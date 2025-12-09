import html2pdf from 'html2pdf.js';
import type { Itinerary } from '../types';

export const pdfService = {
    /**
     * Generate and download PDF from itinerary
     */
    async downloadItineraryPDF(itinerary: Itinerary, elementId: string): Promise<void> {
        const element = document.getElementById(elementId);

        if (!element) {
            throw new Error('Element not found for PDF generation');
        }

        const opt = {
            margin: 0.5,
            filename: `${itinerary.tripRequest.destination}_Itinerary_${new Date().toISOString().slice(0, 10)}.pdf`,
            image: { type: 'jpeg' as const, quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' as const },
        };

        try {
            await html2pdf().set(opt).from(element).save();
        } catch (error) {
            console.error('PDF generation error:', error);
            throw new Error('Failed to generate PDF');
        }
    },
};
