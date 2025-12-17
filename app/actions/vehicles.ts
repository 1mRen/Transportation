"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { Vehicle } from "@/lib/types";
import { uploadVehicleDocument, deleteVehicleDocument } from "@/lib/supabase-vehicle-storage";

export async function getVehicles(): Promise<Vehicle[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("vehicles")
      .select("*, assigned_driver:drivers!assigned_driver_id(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching vehicles:", error);
      return [];
    }
    return data || [];
  } catch (error) {
    console.error("Error in getVehicles:", error);
    return [];
  }
}

export async function getVehicle(id: string): Promise<Vehicle | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("vehicles")
      .select("*, assigned_driver:drivers!assigned_driver_id(*)")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching vehicle:", error);
      return null;
    }
    return data;
  } catch (error) {
    console.error("Error in getVehicle:", error);
    return null;
  }
}

export async function createVehicle(formData: FormData) {
  const supabase = await createClient();

  // Handle file uploads
  let orImageUrl: string | null = null;
  let crImageUrl: string | null = null;

  const orFile = formData.get("or_image") as File | null;
  const crFile = formData.get("cr_image") as File | null;

  // Create temporary ID for file uploads
  const tempId = crypto.randomUUID();

  try {
    if (orFile && orFile.size > 0) {
      orImageUrl = await uploadVehicleDocument(orFile, tempId, "or");
    }
    if (crFile && crFile.size > 0) {
      crImageUrl = await uploadVehicleDocument(crFile, tempId, "cr");
    }
  } catch (error) {
    return {
      error: `Failed to upload documents: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }

  const assignedDriverId = formData.get("assigned_driver_id") as string;
  
  const data = {
    plate_number: formData.get("plate_number") as string,
    vehicle_type: formData.get("vehicle_type") as string,
    capacity: parseInt(formData.get("capacity") as string),
    status: (formData.get("status") as string) || "available",
    assigned_driver_id: assignedDriverId || null,
    or_image_url: orImageUrl,
    cr_image_url: crImageUrl,
  };

  const { error } = await supabase.from("vehicles").insert(data);

  if (error) {
    // Clean up uploaded files if insert fails
    if (orImageUrl) await deleteVehicleDocument(orImageUrl).catch(console.error);
    if (crImageUrl) await deleteVehicleDocument(crImageUrl).catch(console.error);
    return { error: error.message };
  }

  revalidatePath("/dashboard/vehicles");
  return { success: true };
}

export async function updateVehicle(id: string, formData: FormData) {
  const supabase = await createClient();

  // Get existing vehicle to preserve existing image URLs if not updating
  const existingVehicle = await getVehicle(id);
  if (!existingVehicle) {
    return { error: "Vehicle not found" };
  }

  // Handle file uploads
  let orImageUrl: string | null = existingVehicle.or_image_url;
  let crImageUrl: string | null = existingVehicle.cr_image_url;

  const orFile = formData.get("or_image") as File | null;
  const crFile = formData.get("cr_image") as File | null;

  try {
    if (orFile && orFile.size > 0) {
      // Delete old OR if exists
      if (existingVehicle.or_image_url) {
        await deleteVehicleDocument(existingVehicle.or_image_url).catch(console.error);
      }
      orImageUrl = await uploadVehicleDocument(orFile, id, "or");
    }
    if (crFile && crFile.size > 0) {
      // Delete old CR if exists
      if (existingVehicle.cr_image_url) {
        await deleteVehicleDocument(existingVehicle.cr_image_url).catch(console.error);
      }
      crImageUrl = await uploadVehicleDocument(crFile, id, "cr");
    }
  } catch (error) {
    return {
      error: `Failed to upload documents: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }

  const assignedDriverId = formData.get("assigned_driver_id") as string;
  
  const data = {
    plate_number: formData.get("plate_number") as string,
    vehicle_type: formData.get("vehicle_type") as string,
    capacity: parseInt(formData.get("capacity") as string),
    status: formData.get("status") as string,
    assigned_driver_id: assignedDriverId || null,
    or_image_url: orImageUrl,
    cr_image_url: crImageUrl,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("vehicles")
    .update(data)
    .eq("id", id);

  if (error) {
    // Clean up uploaded files if update fails
    if (orFile && orFile.size > 0 && orImageUrl && orImageUrl !== existingVehicle.or_image_url) {
      await deleteVehicleDocument(orImageUrl).catch(console.error);
    }
    if (crFile && crFile.size > 0 && crImageUrl && crImageUrl !== existingVehicle.cr_image_url) {
      await deleteVehicleDocument(crImageUrl).catch(console.error);
    }
    return { error: error.message };
  }

  revalidatePath("/dashboard/vehicles");
  revalidatePath(`/dashboard/vehicles/${id}`);
  return { success: true };
}

export async function deleteVehicle(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("vehicles").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/vehicles");
  return { success: true };
}



