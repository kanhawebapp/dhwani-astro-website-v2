import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const ALLOWED_HOSTS = new Set([
  "pdf.astrologyapi.com",
  "pdfapilambda.s3.ap-south-1.amazonaws.com",
  "s3.ap-south-1.amazonaws.com",
]);

// Validate URL and restrict S3 bucket access
function isTrustedPdfUrl(url) {
  if (url.protocol !== "https:") {
    return false;
  }

  // AstrologyAPI PDF domain
  if (url.hostname === "pdf.astrologyapi.com") {
    return true;
  }

  // S3 virtual-hosted-style URL
  if (url.hostname === "pdfapilambda.s3.ap-south-1.amazonaws.com") {
    return true;
  }

  // S3 path-style URL
  if (
    url.hostname === "s3.ap-south-1.amazonaws.com" &&
    url.pathname.startsWith("/pdfapilambda/")
  ) {
    return true;
  }

  return false;
}

async function fetchTrustedPdf(initialUrl) {
  let currentUrl = new URL(initialUrl);

  for (let i = 0; i <= 5; i++) {
    if (!isTrustedPdfUrl(currentUrl)) {
      throw new Error("Untrusted PDF URL or redirect");
    }

    const response = await fetch(currentUrl.toString(), {
      method: "GET",
      cache: "no-store",
      redirect: "manual",
    });

    // Handle redirects safely
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");

      if (!location) {
        throw new Error("PDF redirect location missing");
      }

      currentUrl = new URL(location, currentUrl);
      continue;
    }

    if (!response.ok) {
      const errorText = await response.text();

      console.error("PDF Provider Error:", {
        status: response.status,
        url: currentUrl.toString(),
        response: errorText.slice(0, 500),
      });

      throw new Error(
        `PDF provider returned HTTP ${response.status}: ${errorText.slice(0, 200)}`,
      );
    }

    return {
      response,
      finalUrl: currentUrl.toString(),
    };
  }

  throw new Error("Too many PDF redirects");
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const pdfUrl = searchParams.get("url");

    const requestedFileName =
      searchParams.get("filename") || "Kundali-Report.pdf";

    if (!pdfUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "PDF URL is required",
        },
        { status: 400 },
      );
    }

    let parsedUrl;

    try {
      parsedUrl = new URL(pdfUrl);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid PDF URL",
        },
        { status: 400 },
      );
    }

    if (!isTrustedPdfUrl(parsedUrl)) {
      return NextResponse.json(
        {
          success: false,
          message: "Untrusted PDF URL",
        },
        { status: 400 },
      );
    }

    const { response: pdfResponse, finalUrl } = await fetchTrustedPdf(
      parsedUrl.toString(),
    );

    const contentType = pdfResponse.headers.get("content-type") || "";

    const pdfBuffer = await pdfResponse.arrayBuffer();

    if (!pdfBuffer.byteLength) {
      throw new Error("PDF provider returned an empty file");
    }

    const bytes = new Uint8Array(pdfBuffer);

    const header = new TextDecoder().decode(
      bytes.slice(0, Math.min(bytes.length, 1024)),
    );

    const pdfHeaderIndex = header.indexOf("%PDF-");

    console.log("PDF Diagnostics:", {
      finalUrl,
      status: pdfResponse.status,
      contentType,
      size: pdfBuffer.byteLength,
      pdfHeaderIndex,
    });

    if (pdfHeaderIndex === -1) {
      throw new Error(`Invalid PDF response. Content-Type: ${contentType}`);
    }

    const safeFileName = requestedFileName
      .replace(/[^\w.-]/g, "-")
      .replace(/-+/g, "-");

    return new Response(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "Content-Length": String(pdfBuffer.byteLength),
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("PDF Download Route Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "PDF download failed",
      },
      { status: 502 },
    );
  }
}
