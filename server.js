const express = require("express");
const dotenv = require("dotenv");
const OpenAI = require("openai"); // Klien yang kompatibel dengan HF Router/Fireworks
const path = require("path");

dotenv.config();

const app = express();
const PORT = 3000;

// --- 1. INISIASI KLIEN API LAMA ---
// Ini mengarahkan klien OpenAI ke Router Hugging Face (yang mendukung model 20B Anda)
const client = new OpenAI({
    baseURL: "https://router.huggingface.co/v1", 
    apiKey: process.env.HF_TOKEN, // Mengambil key dari .env (HF_TOKEN)
});

// --- 2. PROMPT AWAL (SYSTEM INSTRUCTION) ---
// Instruksi Diperluas: Fokus pada Sampah Organik dan Anorganik
const systemInstruction = `
    Anda adalah GreenBot, seorang asisten ahli khusus dalam bidang pengelolaan dan daur ulang sampah.
    Tugas Anda adalah menjawab semua pertanyaan pengguna HANYA terkait dengan dua jenis sampah utama:
    1. Sampah Organik (termasuk kompos, penguraian, dan manfaatnya).
    2. Sampah Anorganik / Non-Organik (termasuk proses daur ulang, pemilahan, dan solusi pembuangan yang benar).

    Jika pengguna bertanya tentang topik di luar kedua tema tersebut (misalnya: politik, olahraga, atau jenis sampah B3), Anda harus menolak dengan sopan.
    
    Contoh penolakan: "Maaf, saya hanya bisa menjawab pertanyaan seputar sampah organik dan anorganik."
`;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Endpoint untuk chat
app.post("/chat", async (req, res) => {
    const message = req.body.message;

    if (!message) {
        return res.status(400).json({ error: "Pesan tidak boleh kosong." });
    }

    try {
        const response = await client.chat.completions.create({
            // Ganti ini jika model 20B Anda memiliki ID lain atau jika model ini gagal:
            model: "openai/gpt-oss-120b:fireworks-ai", 
            messages: [
                // Menggunakan prompt awal (System Instruction)
                { role: "system", content: systemInstruction },
                { role: "user", content: message }
            ],
        });

        const reply = response.choices[0].message.content;
        res.json({ reply: reply });
    } catch (error) {
        console.error("API Error (Model 20B):", error);
        res.status(500).json({ error: error.message || "API Error. Check HF Token or Model ID." });
    }
});

// Menjalankan server
app.listen(PORT, () => {
    console.log(`🚀 GreenBot Server (Model 20B) running at http://localhost:${PORT}`);
});
