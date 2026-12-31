
export const downloadPdf = async (
  pdfUrl,
  fileName = "Kundali-Report.pdf"
) => {
  if (!pdfUrl) {
    throw new Error("PDF URL not received");
  }

  try {
    const downloadUrl =
      `/api/kundali/download?url=${encodeURIComponent(pdfUrl)}` +
      `&filename=${encodeURIComponent(fileName)}`;

    const response = await fetch(downloadUrl, {
      method: "GET",
      cache: "no-store",
      redirect: "follow",
    });

    const contentType =
      response.headers.get("content-type") || "";

    console.log("DOWNLOAD DEBUG:", {
      requestedUrl: downloadUrl,
      actualUrl: response.url,
      status: response.status,
      redirected: response.redirected,
      contentType,
    });

    if (!response.ok || !contentType.includes("application/pdf")) {
      const responseText = await response.text();

      console.error("SERVER RESPONSE:", {
        status: response.status,
        contentType,
        preview: responseText.slice(0, 1000),
      });

      throw new Error(
        `PDF API failed: HTTP ${response.status}, ${contentType}`
      );
    }

    const blob = await response.blob();

    if (!blob.size) {
      throw new Error("Empty PDF received");
    }

    const bytes = new Uint8Array(await blob.arrayBuffer());

    const signature = new TextDecoder().decode(
      bytes.slice(0, 5)
    );

    if (signature !== "%PDF-") {
      throw new Error("Invalid PDF binary");
    }

    const blobUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = fileName;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);

    return true;
  } catch (error) {
    console.error("PDF DOWNLOAD ERROR:", error);
    throw error;
  }
};
