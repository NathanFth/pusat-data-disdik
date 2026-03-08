import { NextRequest, NextResponse } from "next/server";
import { google } from "googleapis";
import { Readable } from "stream";

// Mengambil variabel lingkungan utama
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.GOOGLE_REFRESH_TOKEN;

// Fungsi untuk mendapatkan ID Folder berdasarkan bidang
function getFolderId(bidang: string | null) {
  switch (bidang) {
    case "sekretariat":
      return process.env.GOOGLE_DRIVE_FOLDER_ID_SEKRETARIAT;
    case "paud":
      return process.env.GOOGLE_DRIVE_FOLDER_ID_PAUD;
    case "sd":
      return process.env.GOOGLE_DRIVE_FOLDER_ID_SD;
    case "smp":
      return process.env.GOOGLE_DRIVE_FOLDER_ID_SMP;
    case "kpbs":
      return process.env.GOOGLE_DRIVE_FOLDER_ID_KPBS;
    default:
      return null;
  }
}

// Fungsi validasi internal
function validateEnv() {
  if (!CLIENT_ID) throw new Error("GOOGLE_CLIENT_ID kosong");
  if (!CLIENT_SECRET) throw new Error("GOOGLE_CLIENT_SECRET kosong");
  if (!REFRESH_TOKEN) throw new Error("GOOGLE_REFRESH_TOKEN kosong");
}

// Inisialisasi OAuth2
function getDriveService() {
  validateEnv();

  const oauth2Client = new google.auth.OAuth2(
    CLIENT_ID,
    CLIENT_SECRET,
    "https://developers.google.com/oauthplayground",
  );

  oauth2Client.setCredentials({
    refresh_token: REFRESH_TOKEN,
  });

  return google.drive({ version: "v3", auth: oauth2Client });
}

// GET: Untuk mengambil daftar file dari folder spesifik
export async function GET(request: NextRequest) {
  try {
    const drive = getDriveService();
    const { searchParams } = new URL(request.url);
    const bidang = searchParams.get("bidang");

    const targetFolderId = getFolderId(bidang);

    if (!targetFolderId) {
      return NextResponse.json(
        {
          success: false,
          error: "Folder ID untuk bidang ini belum diatur di .env.local",
        },
        { status: 400 },
      );
    }

    // Mencari file hanya di dalam folder target
    const query = `'${targetFolderId}' in parents and trashed = false`;

    const response = await drive.files.list({
      q: query,
      fields: "files(id, name, size, createdTime, webViewLink)",
      orderBy: "createdTime desc",
    });

    return NextResponse.json({ success: true, files: response.data.files });
  } catch (error: any) {
    console.error("Drive API Error (GET):", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

// POST: Untuk upload file baru ke folder spesifik
export async function POST(request: NextRequest) {
  try {
    const drive = getDriveService();
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const bidang = formData.get("bidang") as string;

    const targetFolderId = getFolderId(bidang);

    if (!file) {
      return NextResponse.json(
        { success: false, error: "Tidak ada file yang diunggah" },
        { status: 400 },
      );
    }

    if (!targetFolderId) {
      return NextResponse.json(
        { success: false, error: "Folder tujuan tidak ditemukan" },
        { status: 400 },
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const stream = Readable.from(buffer);

    const fileMetadata = {
      name: file.name,
      parents: [targetFolderId], // Upload langsung ke ID sub-folder
    };

    const media = {
      mimeType: file.type || "application/octet-stream",
      body: stream,
    };

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: "id, name, webViewLink",
    });

    return NextResponse.json({ success: true, file: response.data });
  } catch (error: any) {
    console.error("Upload Error (POST):", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}

// DELETE: Untuk menghapus file
export async function DELETE(request: NextRequest) {
  try {
    const drive = getDriveService();
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get("fileId");

    if (!fileId) {
      return NextResponse.json(
        { success: false, error: "File ID dibutuhkan" },
        { status: 400 },
      );
    }

    await drive.files.delete({
      fileId: fileId,
    });

    return NextResponse.json({
      success: true,
      message: "File berhasil dihapus",
    });
  } catch (error: any) {
    console.error("Delete Error (DELETE):", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
