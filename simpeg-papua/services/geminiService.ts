
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateLetterDraft = async (type: string, recipient: string, context: string): Promise<string> => {
  try {
    let prompt = `
      Buatkan isi surat dinas resmi untuk Pemerintah Provinsi Papua.
      Jenis Surat: ${type}
      Penerima: ${recipient}
      Konteks/Isi: ${context}
      
      Gunakan bahasa Indonesia baku dan formal.
      Hanya berikan bagian isi surat (Pembuka, Isi, Penutup). 
      JANGAN sertakan Kop Surat atau Tanda Tangan karena akan ditambahkan oleh sistem.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Gagal menghasilkan draf surat.";
  } catch (error) {
    console.error("Error generating letter:", error);
    return "Terjadi kesalahan saat menghubungi layanan AI.";
  }
};
