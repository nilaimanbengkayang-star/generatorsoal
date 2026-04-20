const API_KEY = 'AIzaSyB_o_nv4puktTIYdh3sOsZEMSpgjEV09ms';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`;

document.getElementById('btnGenerate').addEventListener('click', async () => {
    const materi = document.getElementById('inputMateri').value;
    const jumlah = document.getElementById('jumlahSoal').value;
    const container = document.getElementById('quizContainer');
    const loading = document.getElementById('loading');

    if (!materi) return alert("Isi materinya dulu bosku!");

    loading.classList.remove('hidden');
    container.innerHTML = "";

    const prompt = `Buatkan ${jumlah} soal pilihan ganda dari teks ini: "${materi}". 
    Berikan output dalam bentuk JSON murni (array of objects) dengan struktur: 
    [{"question": "...", "options": ["a", "b", "c", "d"], "answer": "jawaban yang benar", "explanation": "..."}]. 
    Jangan berikan kata-kata pembuka, langsung JSON-nya saja.`;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const data = await response.json();
        const textResponse = data.candidates[0].content.parts[0].text;
        
        // Membersihkan karakter markdown jika ada
        const cleanJson = textResponse.replace(/```json|```/g, "");
        const questions = JSON.parse(cleanJson);

        renderQuiz(questions);
    } catch (err) {
        alert("Gagal ambil data. Cek API Key atau koneksi lo.");
    } finally {
        loading.classList.add('hidden');
    }
});

function renderQuiz(data) {
    const container = document.getElementById('quizContainer');
    data.forEach((q, idx) => {
        const div = document.createElement('div');
        div.className = 'quiz-item';
        div.innerHTML = `
            <h3>${idx + 1}. ${q.question}</h3>
            <div class="options">
                ${q.options.map(opt => `<button onclick="check(this, '${q.answer}')">${opt}</button>`).join('')}
            </div>
            <p style="margin-top:10px; font-size: 0.9em; display:none" class="explain">💡 ${q.explanation}</p>
        `;
        container.appendChild(div);
    });
}

function check(btn, correct) {
    const parent = btn.parentElement;
    const explanation = parent.nextElementSibling;
    
    if (btn.innerText === correct) {
        btn.style.background = "#22c55e";
        btn.style.color = "white";
    } else {
        btn.style.background = "#ef4444";
        btn.style.color = "white";
    }
    explanation.style.display = "block"; // Tampilkan penjelasan
}