import supabase from "../supabaseClient";

// Determine file type category from MIME type
function getFileType(mimeType) {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  if (mimeType.startsWith("audio/")) return "audio";
  return null;
}

// Upload a single file to Supabase Storage
// and insert a record into incident_media
export async function uploadIncidentMedia(file, caseId, userId) {
  const fileType = getFileType(file.type);

  if (!fileType) {
    return { error: `Unsupported file type: ${file.type}` };
  }

  // Build a unique storage path: caseId/timestamp-filename
  const timestamp = Date.now();
  const safeName  = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath  = `${caseId}/${timestamp}-${safeName}`;

  // Upload file to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("incident-media")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return { error: uploadError.message };
  }

  // Get the storage URL
  const { data: urlData } = supabase.storage
    .from("incident-media")
    .getPublicUrl(filePath);

  // Insert metadata record into incident_media table
  const { error: dbError } = await supabase
    .from("incident_media")
    .insert({
      case_id:     caseId,
      file_name:   file.name,
      file_url:    urlData.publicUrl,
      file_type:   fileType,
      file_size:   file.size,
      uploaded_by: userId,
    });

  if (dbError) {
    return { error: dbError.message };
  }

  return { success: true, filePath };
}

// Upload multiple files at once
export async function uploadMultipleMedia(files, caseId, userId) {
  const results = await Promise.all(
    Array.from(files).map(file =>
      uploadIncidentMedia(file, caseId, userId)
    )
  );

  const errors = results.filter(r => r.error).map(r => r.error);
  return {
    success: errors.length === 0,
    errors,
  };
}