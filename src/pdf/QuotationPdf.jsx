import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateQuotationPDF = ({
    quotationNo,
    customerName,
    items,
    grandTotal,
    createdBy
}) => {
    const doc = new jsPDF();

    /* ===== HEADER ===== */
    doc.setFontSize(14);
    doc.text("SUPASH INDUSTRIES", 14, 15);

    doc.setFontSize(10);
    doc.text("Quotation", 14, 22);

    doc.text(`Quotation No: ${quotationNo}`, 14, 30);
    doc.text(`Customer: ${customerName}`, 14, 36);
    doc.text(`Created By: ${createdBy}`, 14, 42);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 48);

    /* ===== TABLE ===== */
    const tableData = items.map((i, idx) => [
        idx + 1,
        i.articleNo,
        i.variant,
        i.quantitySold,
        `₹ ${i.costPerPc}`,
        `₹ ${i.itemTotal.toFixed(2)}`
    ]);

    autoTable(doc, {
        startY: 55,
        head: [[
            "#",
            "Article",
            "Variant",
            "Quantity",
            "Cost / Pc",
            "Total"
        ]],
        body: tableData,
        styles: {
            fontSize: 9
        },
        headStyles: {
            fillColor: [40, 40, 40]
        }
    });

    /* ===== GRAND TOTAL ===== */
    const finalY = doc.lastAutoTable.finalY || 60;
    doc.setFontSize(11);
    doc.text(
        `Grand Total: ₹ ${grandTotal.toFixed(2)}`,
        14,
        finalY + 10
    );

    /* ===== FOOTER ===== */
    doc.setFontSize(9);
    doc.text(
        "This is a computer generated quotation.",
        14,
        285
    );

    /* ===== DOWNLOAD ===== */
    doc.save(`${quotationNo}.pdf`);
};
