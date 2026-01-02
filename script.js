import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";


const firebaseConfig = {
  apiKey: "AIzaSyCGzufB13W3QQrT2DymiTPyO_dbaVcU4zQ",
  authDomain: "wefwefw-b1c1b.firebaseapp.com",
  projectId: "wefwefw-b1c1b",
  storageBucket: "wefwefw-b1c1b.firebasestorage.app",
  messagingSenderId: "501711957332",
  appId: "1:501711957332:web:219924dbd56cdc7a722cc1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const btnUpload = document.getElementById('btn-upload');
const jokeInput = document.getElementById('my-joke-input');
const listContainer = document.getElementById('list-container');
const uploadCard = document.getElementById('upload-card');
const accountSection = document.getElementById('account-section');
const accountEmail = document.getElementById('account-email');

const authSection = document.getElementById('auth-section');
const mainSection = document.getElementById('main-section');
const btnAction = document.getElementById('btn-action');
const toggleAuth = document.getElementById('toggle-auth');
const jokeText = document.getElementById('joke-text');
const btnJoke = document.getElementById('btn-joke');

let isLoginMode = false;

toggleAuth.onclick = () => {
    isLoginMode = !isLoginMode;
    document.getElementById('form-title').innerText = isLoginMode ? "Login Bang" : "Daftar Dulu Bang";
    btnAction.innerText = isLoginMode ? "Login" : "Register";
    toggleAuth.innerHTML = isLoginMode ? "Belum punya akun? <span>Daftar di sini</span>" : "Sudah punya akun? <span>Login di sini</span>";
};


btnAction.onclick = async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        if (isLoginMode) {
            await signInWithEmailAndPassword(auth, email, password);
        } else {
            await createUserWithEmailAndPassword(auth, email, password);
            alert("Berhasil daftar! Silahkan login.");
            isLoginMode = true;
        }
    } catch (err) {
        alert(err.message);
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) {
        authSection.classList.add('hidden');
        mainSection.classList.remove('hidden');
        btnUpload.disabled = false;
        jokeInput.disabled = false;
        btnUpload.classList.remove('disabled');
        loadUserJokes();
    } else {
        authSection.classList.remove('hidden');
        mainSection.classList.add('hidden');
        btnUpload.disabled = true;
        jokeInput.disabled = true;
        btnUpload.classList.add('disabled');
        loadUserJokes();
        if (uploadCard) uploadCard.classList.add('hidden');
        if (accountSection) accountSection.classList.add('hidden');
        if (accountEmail) accountEmail.textContent = '';
    }
});

document.getElementById('btn-logout').onclick = () => signOut(auth);

const useIndonesianJokes = true;

const INDONESIAN_JOKES = [
    'Kenapa kursi nggak bisa bohong? Karena dia selalu duduk di posisinya.',
    'Kenapa keyboard sedih? Karena banyak tombol yang nggak ditekan.',
    'Kenapa burung nggak pakai jaket? Karena mereka sudah punya bulu.',
    'Aku cerita ke tanaman, dia jawab: "Daun sendiri yang penting."',
    'Kenapa matematika susah? Karena masalahnya selalu bertambah.',
    'Hidup itu sederhana, yang ribet cuma ekspektasi.',
  'Aku bukan malas, aku cuma hemat energi untuk kekecewaan berikutnya.',
  'Semua orang punya tujuan hidup, aku punya cicilan pikiran.',
  'Katanya waktu menyembuhkan segalanya, tapi sampai sekarang aku masih inget.',
  'Tenang aja, semua akan baik-baik saja… kalau tidak, ya sudah.',
  'Aku tidak tersesat, cuma jalan hidupnya muter-muter.',
  'Masalah itu seperti bayangan, makin dikejar makin kelihatan.',
  'Hidup ngajarin banyak hal, sayangnya nggak pernah kasih tutorial.',
  'Aku optimis, cuma sering kalah sama realita.',
  'Rencana hidupku rapi, eksekusinya yang berantakan.',

  'Mahasiswa itu bukan kelelahan, cuma kurang libur seumur hidup.',
  'Deadline itu adil, semua orang stres di waktu yang sama.',
  'Tugas kelompok mengajarkan arti kesabaran tingkat dewa.',
  'IPK naik turun, mental stabil itu bonus.',
  'Kuliah mengajarkan manajemen waktu… sayangnya waktu yang ngatur kita.',

  'Program jalan bukan berarti benar.',
  'Bug itu bukan kesalahan, tapi fitur yang belum ikhlas.',
  'Code bekerja hari ini bukan jaminan besok masih mau.',
  'Error muncul bukan karena salah, tapi karena berani mencoba.',
  'Debugging itu seni menyalahkan diri sendiri dengan elegan.',

  'Aku baik-baik saja, cuma capek versi deluxe.',
  'Bahagia itu sederhana, yang mahal cuma prosesnya.',
  'Tenang, hidup nggak ke mana-mana… kecuali makin rumit.',
  'Aku kuat, cuma kadang pengen logout sebentar.',
  'Semua orang punya topeng, aku cuma lupa lepas.',

  'Kalau hidupku berantakan, tenang… itu salah kebijakan.',
  'Katanya negara hadir, tapi pas aku butuh malah afk.',
  'Aku nggak gagal, sistemnya yang konsisten bikin susah.',
  'Masa depan cerah, cuma listriknya sering mati.',
  'Hidup keras bukan karena aku lemah, tapi aturannya kuat.',
  'Kami disuruh bermimpi besar, tapi jalannya berlubang.',
  'Katanya ekonomi tumbuh, tapi dompetku nggak ikut rapat.',
  'Pendidikan katanya penting, makanya bikin stres dulu.',
  'Aku bukan pengangguran, aku korban kebijakan.',
  'Negara kaya sumber daya, rakyat kaya sabar.',

  'Harga naik itu bukan inflasi, itu ujian iman.',
  'Katanya lapangan kerja banyak, mungkin aku salah lapangan.',
  'Janji politik itu abadi, realisasinya musiman.',
  'Kalau hidupku stuck, mungkin infrastrukturnya.',
  'Katanya semua demi rakyat, rakyat yang mana belum jelas.',

  'Kami disuruh taat aturan, aturannya berubah tiap update.',
  'Katanya transparan, tapi yang kelihatan cuma spanduk.',
  'Aku nggak sinis, cuma kebanyakan janji.',
  'Negara kuat, rakyat diminta kuat juga.',
  'Kalau capek hidup, ingat: ini hasil kebijakan publik.',

  'Bukan salahku miskin, ini desain sistem.',
  'Katanya subsidi tepat sasaran, sasarannya bukan aku.',
  'Kami diminta bersyukur, walau standarnya terus diturunin.',
  'Negara maju, rakyat disuruh ngikut lari.',
  'ini hidup gini amat',
  'bangke',
  'tuhan bersama orang teknik dan kulit hitam',
  'besok libur',
  'tut tut tut tuut tuuut tuuut',
  'Kalau masa depan gelap, mungkin lampunya belum dianggarkan.',

    'Aku bangun pagi dengan semangat, lalu duduk, lalu hilang.',
  'Hidup itu seperti sandal swalayan, pas dicari malah nggak ada.',
  'Aku nggak bingung, cuma pikiranku kebanyakan tab kebuka.',
  'Kadang aku diem bukan mikir, tapi loading.',
  'Aku ingin sukses, tapi rebahan juga butuh komitmen.',

  'Aku nanya jam, dijawab pengalaman hidup.',
  'Hidup ini random, kayak playlist yang nggak pernah aku buat.',
  'Aku nggak telat, waktunya aja jalan lebih cepat.',
  'Aku fokus, cuma ke arah yang salah.',
  'Aku punya rencana, tapi rencananya punya rencana lain.',

  'Aku bukan lupa, memoriku lagi cuti.',
  'Aku capek bukan karena kerja, tapi karena sadar.',
  'Aku serius, tapi realita nggak ikut.',
  'Aku nggak ngapa-ngapain, tapi entah kenapa lelah.',
  'Aku nyari arti hidup, ketemunya diskon.',

  'Aku bukan gagal, cuma versi trial.',
  'Aku pengen berubah, tapi males update.',
  'Aku tenang, cuma pikiran berisik.',
  'Aku nggak salah jalan, cuma muter aja.',
  'Aku hidup, itu aja udah pencapaian.',

   'kok kamu masih disini?',

    'Aku ke dapur buat minum, pulangnya bawa pikiran.',
  'Aku nggak sedih, cuma senyumnya lagi cuti.',
  'Hidup itu keras, makanya aku lunak.',
  'Aku duduk lama bukan capek, cuma lagi jadi kursi.',
  'Aku nyari jawaban, ketemunya pertanyaan baru.',

  'Aku bukan bingung, dunia aja kebanyakan pilihan.',
  'Aku fokus, tapi ke arah yang nggak disediakan.',
  'Aku diam karena suara di kepala lagi rapat.',
  'Aku bangun tidur, tapi pikiranku masih offline.',
  'Aku nunggu motivasi, motivasinya lagi di jalan.',

  'Aku mau berubah, tapi lupa jadi siapa.',
  'Aku kuat, cuma gravitasi lebih kuat.',
  'Aku mikir keras, tapi hasilnya lembek.',
  'Aku nggak kemana-mana, tapi capek.',
  'Aku baik-baik saja, definisi baiknya fleksibel.',

  'Aku nyoba tenang, tapi realita nyolek.',
  'Aku bukan hilang arah, cuma muter buat variasi.',
  'Aku pengen sukses, tapi langkahnya typo.',
  'Aku sadar diri, tapi diri yang mana.',
  'Aku hidup normal, cuma normalnya beda.'
];

async function getIndonesianJoke() {
    try {

        return INDONESIAN_JOKES[Math.floor(Math.random() * INDONESIAN_JOKES.length)];
    } catch (e) {
        return INDONESIAN_JOKES[Math.floor(Math.random() * INDONESIAN_JOKES.length)];
    }
}

btnJoke.onclick = async () => {
    jokeText.innerText = "Sabar... lagi mikir jokes...";
    try {
        if (useIndonesianJokes) {
            const j = await getIndonesianJoke();
            jokeText.innerText = j || "Coba klik lagi, tadi gagal lucu.";
        } else {
            const res = await fetch('https://v2.jokeapi.dev/joke/Any?type=single');
            const data = await res.json();
            jokeText.innerText = data.joke || "Coba klik lagi, tadi gagal lucu.";
        }
    } catch (err) {
        jokeText.innerText = "Waduh, koneksi bapuk.";
    }
};


btnUpload.onclick = async () => {
    const text = jokeInput.value;
    if (!text) return alert("Isi dulu jokesnya Bang!");
    if (!auth.currentUser) return alert('Silahkan login dulu untuk upload jokes.');

    try {
        await addDoc(collection(db, "jokes_user"), {
            teks: text,
            penulis: auth.currentUser.email || 'anonymous',
            uid: auth.currentUser.uid || null,
            waktu: new Date()
        });
        alert("Jokes berhasil di-upload!");
        jokeInput.value = "";
        loadUserJokes();
    } catch (e) {
        console.error("Error nambahin data: ", e);
        alert('Gagal upload jokes. Coba lagi.');
    }
};

async function loadUserJokes() {
    listContainer.innerHTML = "Memuat jokes user...";
    const q = query(collection(db, "jokes_user"), orderBy("waktu", "desc"));
    const querySnapshot = await getDocs(q);
    
    listContainer.innerHTML = "";
    const currentUid = auth.currentUser ? auth.currentUser.uid : null;
    querySnapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const item = document.createElement('li');
        item.style.borderBottom = "1px solid #eee";
        item.style.padding = "10px 0";

        const author = data.penulis || 'unknown';
        const isMine = data.uid && currentUid && data.uid === currentUid;
        const timeStr = data.waktu?.toDate ? data.waktu.toDate().toLocaleString() : (data.waktu ? new Date(data.waktu).toLocaleString() : '');

        const topRow = document.createElement('div');
        topRow.style.display = 'flex';
        topRow.style.justifyContent = 'space-between';
        topRow.style.alignItems = 'center';
        topRow.style.gap = '8px';

        const authorDiv = document.createElement('div');
        authorDiv.style.fontSize = '0.95rem';
        authorDiv.innerHTML = `<strong>${author}</strong>${isMine ? ' <small style="color: #0d6efd;">(You)</small>' : ''}`;

        const timeDiv = document.createElement('div');
        timeDiv.style.fontSize = '0.75rem';
        timeDiv.style.color = '#6b7280';
        timeDiv.textContent = timeStr;

        topRow.appendChild(authorDiv);
        topRow.appendChild(timeDiv);

        const teksDiv = document.createElement('div');
        teksDiv.style.marginTop = '6px';
        teksDiv.style.fontSize = '0.98rem';
        teksDiv.textContent = data.teks;

        item.appendChild(topRow);
        item.appendChild(teksDiv);

        if (isMine) {
            const actions = document.createElement('div');
            actions.style.marginTop = '8px';
            actions.style.display = 'flex';
            actions.style.justifyContent = 'flex-end';

            const delBtn = document.createElement('button');
            delBtn.textContent = 'Hapus';
            delBtn.className = 'secondary delete-btn';
            delBtn.style.background = '#ff4d4f';
            delBtn.style.border = 'none';
            delBtn.style.color = '#fff';
            delBtn.style.padding = '6px 10px';
            delBtn.style.borderRadius = '6px';
            delBtn.style.cursor = 'pointer';

            delBtn.onclick = async () => {
                const ok = confirm('Yakin mau hapus jokes ini?');
                if (!ok) return;
                try {
                    await deleteDoc(doc(db, 'jokes_user', docSnap.id));
                    loadUserJokes();
                } catch (e) {
                    console.error('Gagal hapus:', e);
                    alert('Gagal menghapus jokes. Coba lagi.');
                }
            };

            actions.appendChild(delBtn);
            item.appendChild(actions);
        }

        listContainer.appendChild(item);
    });
}

if (uploadCard) uploadCard.classList.add('hidden');
if (accountSection) accountSection.classList.add('hidden');
loadUserJokes();