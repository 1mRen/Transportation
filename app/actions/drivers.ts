"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { Driver } from "@/lib/types";
import { uploadDriverDocument, deleteDriverDocument } from "@/lib/supabase-driver-storage";

export async function getDrivers(): Promise<Driver[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching drivers:", error);
      return [];
    }
    return data || [];
  } catch (error) {
    console.error("Error in getDrivers:", error);
    return [];
  }
}

export async function getDriver(id: string): Promise<Driver | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("drivers")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching driver:", error);
      return null;
    }
    return data;
  } catch (error) {
    console.error("Error in getDriver:", error);
    return null;
  }
}

export async function createDriver(formData: FormData) {
  const supabase = await createClient();

  // Handle file uploads
  let licenseImageUrl: string | null = null;
  let photoUrl: string | null = null;

  const licenseFile = formData.get("license_image") as File | null;
  const photoFile = formData.get("photo") as File | null;

  // Create temporary ID for file uploads
  const tempId = crypto.randomUUID();

  try {
    if (licenseFile && licenseFile.size > 0) {
      licenseImageUrl = await uploadDriverDocument(licenseFile, tempId, "license");
    }
    if (photoFile && photoFile.size > 0) {
      photoUrl = await uploadDriverDocument(photoFile, tempId, "photo");
    }
  } catch (error) {
    return {
      error: `Failed to upload documents: ${error instanceof Error ? error.message : "Unknown error"}`,
    };
  }

  const data = {
    name: formData.get("name") as string,
    license_no: formData.get("license_no") as string,
    status: (formData.get("status") as string) || "available",
    license_image_url: licenseImageUrl,
    photo_url: photoUrl,
  };

  const { error } = await supabase.from("drivers").insert(data);

  if (error) {
    // Clean up uploaded files if insert fails
    if (licenseImageUrl) await deleteDriverDocument(licenseImageUrl).catch(console.error);
    if (photoUrl) await deleteDriverDocument(photoUrl).catch(console.error);
    return { error: error.message };
  }

  revalidatePath("/dashboard/drivers");
  return { success: true };
}

export async function updateDriver(id: string, formData: FormData) {
  const supabase = await createClient();

  const data = {
    name: formData.get("name") as string,
    license_no: formData.get("license_no") as string,
    status: formData.get("status") as string,
    updated_at: new Date().toISOString(),
  };

  const { error } = await supabase
    .from("drivers")
    .update(data)
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/drivers");
  revalidatePath(`/dashboard/drivers/${id}`);
  return { success: true };
}

export async function deleteDriver(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("drivers").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/drivers");
  return { success: true };
}



