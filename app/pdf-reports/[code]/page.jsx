import PdfReportPage from "@/components/navbarcomp/pdfReports/PdfReportPage";

export default async function Page({ params }) {
  const { code } = await params;

  return <PdfReportPage code={code} />;
}