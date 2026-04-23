// Variabel global dengan Local Storage Check
let playerData = JSON.parse(localStorage.getItem('tebakHurufPlayer')) || {};
let lives = 5;
let score = 0;
let gameHistory = []; // Untuk merekam data tabel laporan
let mistakesOnCurrent = 0;
let currentIndex = 0;
let activeSwatch = null;
let dragClone = null;

// Mengecek saat halaman dimuat
window.addEventListener('DOMContentLoaded', () => {
    // Generate Alphabet Swatches
    generateAlphabetSwatches();

    if (playerData.name && playerData.school && playerData.district) {
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('login-screen').classList.remove('flex');

        const header = document.getElementById('game-header');
        const main = document.getElementById('game-main');

        header.classList.remove('hidden'); header.classList.add('flex');
        main.classList.remove('hidden'); main.classList.add('flex');

        updateStatsUI();
        initCarousel();
    }

    // Login Form Listener
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            playerData = {
                name: document.getElementById('player-name').value.trim(),
                school: document.getElementById('player-school').value.trim(),
                district: document.getElementById('player-district').value.trim()
            };

            localStorage.setItem('tebakHurufPlayer', JSON.stringify(playerData));

            document.getElementById('login-screen').classList.add('hidden');
            document.getElementById('login-screen').classList.remove('flex');

            const header = document.getElementById('game-header');
            const main = document.getElementById('game-main');

            header.classList.remove('hidden'); header.classList.add('flex');
            main.classList.remove('hidden'); main.classList.add('flex');

            updateStatsUI();
            initCarousel();
        });
    }

    window.addEventListener('resize', updateCarouselPosition);
});

// Fungsi Generate Balok Huruf
function generateAlphabetSwatches() {
    const container = document.getElementById('alphabet-container');
    if (!container) return;

    const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
    const blockColors = ['bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-yellow-400 text-gray-900', 'bg-pink-400', 'bg-purple-400', 'bg-orange-400', 'bg-teal-400'];

    container.innerHTML = '';
    alphabet.forEach((letter, i) => {
        const colorClass = blockColors[i % blockColors.length];
        const textClass = colorClass.includes('text-gray-900') ? '' : 'text-white';

        const swatch = document.createElement('div');
        swatch.className = `letter-swatch touch-none w-full aspect-square max-w-[3.5rem] mx-auto rounded-lg sm:rounded-xl border-[2px] sm:border-4 border-gray-800 ${colorClass} ${textClass} flex items-center justify-center font-black text-sm sm:text-2xl cursor-grab active:cursor-grabbing hover:scale-110 hover:-translate-y-1 sm:hover:-translate-y-2 transition-transform shadow-[0_3px_0_#374151] sm:shadow-[0_5px_0_#374151] shrink-0 shiny-element`;
        swatch.setAttribute('data-letter', letter);
        swatch.innerText = letter;

        container.appendChild(swatch);
    });
}

// Fungsi Update Nyawa & Skor di Layar
function updateStatsUI() {
    const heartsDisplay = document.getElementById('lives-display');
    if (heartsDisplay) {
        const hearts = '❤️'.repeat(lives) + '🖤'.repeat(5 - lives);
        heartsDisplay.innerText = hearts;
    }

    const scoreDisplay = document.getElementById('score-display');
    if (scoreDisplay) {
        scoreDisplay.innerText = score;
        scoreDisplay.classList.add('scale-150');
        setTimeout(() => scoreDisplay.classList.remove('scale-150'), 200);
    }
}

// Fungsi Selesai Permainan
function endGame(isWin) {
    document.getElementById('color-palette-section').classList.add('opacity-30', 'pointer-events-none');

    const endMsg = document.getElementById('end-message');
    const endTitle = document.getElementById('end-title');

    endMsg.classList.remove('hidden');

    if (isWin) {
        endTitle.innerHTML = "Luar Biasa! 🎉";
        endTitle.className = "text-5xl sm:text-6xl font-black text-yellow-400 drop-shadow-[3px_3px_0_#374151] mb-2 text-center leading-tight px-4 animate-bounce";
    } else {
        endTitle.innerHTML = "Yah, Nyawa Habis! 💔";
        endTitle.className = "text-4xl sm:text-5xl font-black text-red-500 drop-shadow-[3px_3px_0_#374151] mb-2 text-center leading-tight px-4 animate-bounce";
    }

    document.getElementById('final-score').innerText = score;

    const totalSalah = 5 - lives;
    const payloadData = {
        name: playerData.name,
        school: playerData.school,
        district: playerData.district,
        correct: currentIndex,
        wrong: totalSalah,
        score: score,
        history: gameHistory
    };

    const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyOZg7UEdjY85eWun9QkwbKvLbTgRcC71dZQBEKXx7DIgs0dHgcioKt9QX2G3CftsMJ/exec";

    if (SCRIPT_URL !== "URL_APPS_SCRIPT_ANDA_DISINI") {
        fetch(SCRIPT_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payloadData)
        })
            .then(response => response.json())
            .then(data => console.log("Berhasil merekam data ke Spreadsheet!", data))
            .catch(error => console.error("Gagal merekam data:", error));
    }
}

// Fungsi Download Laporan Word (.doc)
function downloadReport() {
    const headerStr = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Laporan Permainan</title></head><body>";
    const footerStr = "</body></html>";

    let html = `<h1 style="text-align: center; color: #9333ea; font-family: sans-serif;">Laporan Hasil Permainan Tebak Huruf Awal</h1>`;
    html += `<hr><p style="font-family: sans-serif; font-size: 14px;"><strong>Nama:</strong> ${playerData.name}<br><strong>Sekolah:</strong> ${playerData.school}<br><strong>Kecamatan:</strong> ${playerData.district}</p>`;
    html += `<p style="font-family: sans-serif; font-size: 14px;"><strong>Skor Akhir:</strong> ${score} / 100<br><strong>Sisa Nyawa:</strong> ${lives} / 5</p>`;

    html += `<table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%; text-align: center; font-family: sans-serif; font-size: 14px;">`;
    html += `<tr style="background-color: #f3e8ff; color: #6b21a8;"><th>No</th><th>Benda Target</th><th>Huruf Yang Diminta</th><th>Status (Hasil)</th></tr>`;

    gameHistory.forEach((item, i) => {
        let statusText = item.mistakes === 0 ? '<span style="color: green;">Benar (Lancar)</span>' : `<span style="color: #d97706;">Benar (Setelah ${item.mistakes}x Salah)</span>`;
        html += `<tr><td>${i + 1}</td><td>${item.emoji} ${item.name}</td><td style="text-transform: lowercase;">${item.targetLetter}</td><td>${statusText}</td></tr>`;
    });

    if (lives <= 0 && currentIndex < gameData.length) {
        html += `<tr><td>${gameHistory.length + 1}</td><td>${gameData[currentIndex].emoji} ${gameData[currentIndex].name}</td><td style="text-transform: lowercase;">${gameData[currentIndex].match}</td><td><strong style="color: red;">Gagal (Nyawa Habis)</strong></td></tr>`;
    }

    html += `</table>`;

    const blob = new Blob(['\ufeff', headerStr + html + footerStr], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `Laporan_TebakHuruf_${playerData.name.replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Logika Pop-Up
function openManual() {
    const modal = document.getElementById('manual-modal');
    const content = document.getElementById('manual-content');
    if (!modal || !content) return;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
    });
}

function closeManual() {
    const modal = document.getElementById('manual-modal');
    const content = document.getElementById('manual-content');
    if (!modal || !content) return;
    modal.classList.add('opacity-0');
    content.classList.remove('scale-100');
    content.classList.add('scale-95');
    setTimeout(() => { modal.classList.add('hidden'); }, 300);
}

function openFeedback() {
    const modal = document.getElementById('feedback-modal');
    const content = document.getElementById('feedback-content');
    if (!modal || !content) return;
    document.getElementById('feedback-error').classList.add('hidden');
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
    });
}

function closeFeedback() {
    const modal = document.getElementById('feedback-modal');
    const content = document.getElementById('feedback-content');
    if (!modal || !content) return;
    modal.classList.add('opacity-0');
    content.classList.remove('scale-100');
    content.classList.add('scale-95');
    setTimeout(() => { modal.classList.add('hidden'); }, 300);
}

function sendToWhatsApp() {
    const textArea = document.getElementById('feedback-text');
    const errorMessage = document.getElementById('feedback-error');
    if (!textArea || !errorMessage) return;
    const text = textArea.value.trim();

    if (text === "") {
        errorMessage.classList.remove('hidden');
        textArea.classList.add('border-red-400', 'bg-red-50');
        return;
    }
    errorMessage.classList.add('hidden');
    textArea.classList.remove('border-red-400', 'bg-red-50');

    const phoneNumber = "6282266452216";
    const userName = playerData.name ? playerData.name : "Pemain";
    const userSchool = playerData.school ? playerData.school : "-";
    const userDistrict = playerData.district ? playerData.district : "-";
    const messageTemplate = `Halo Admin Tebak Huruf Awal!\n\nNama: ${userName}\nSekolah: ${userSchool} (Kec. ${userDistrict})\n\nSaya ingin menyampaikan saran/kritik:\n"${text}"\n\nTerima kasih.`;

    const encodedText = encodeURIComponent(messageTemplate);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedText}`, '_blank');
    closeFeedback();
    textArea.value = "";
}

function openExitModal() {
    const modal = document.getElementById('exit-modal');
    const content = document.getElementById('exit-content');
    if (!modal || !content) return;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
        content.classList.remove('scale-95');
        content.classList.add('scale-100');
    });
}

function closeExitModal() {
    const modal = document.getElementById('exit-modal');
    const content = document.getElementById('exit-content');
    if (!modal || !content) return;
    modal.classList.add('opacity-0');
    content.classList.remove('scale-100');
    content.classList.add('scale-95');
    setTimeout(() => { modal.classList.add('hidden'); }, 300);
}

function confirmExit() {
    localStorage.removeItem('tebakHurufPlayer');
    location.reload();
}

// Logika Permainan Utama
function getShuffledData(data) {
    let shuffled = [];
    let isValid = false;
    while (!isValid) {
        shuffled = [...data];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        isValid = true;
        for (let i = 1; i < shuffled.length; i++) {
            if (shuffled[i].match === shuffled[i - 1].match) {
                isValid = false;
                break;
            }
        }
    }
    return shuffled;
}

const gameData = getShuffledData([
    { match: 'a', emoji: '🍎', name: 'Apel' }, { match: 's', emoji: '🍓', name: 'Stroberi' },
    { match: 'd', emoji: '🍃', name: 'Daun' }, { match: 'k', emoji: '🐸', name: 'Katak' },
    { match: 'c', emoji: '👖', name: 'Celana' }, { match: 'p', emoji: '🐋', name: 'Paus' },
    { match: 'p', emoji: '🍌', name: 'Pisang' }, { match: 'b', emoji: '🌻', name: 'Bunga Matahari' },
    { match: 'j', emoji: '🍊', name: 'Jeruk' }, { match: 'w', emoji: '🥕', name: 'Wortel' },
    { match: 'a', emoji: '🍇', name: 'Anggur' }, { match: 't', emoji: '🍆', name: 'Terong' },
    { match: 'b', emoji: '🌸', name: 'Bunga Sakura' }, { match: 'b', emoji: '🐷', name: 'Babi' },
    { match: 'd', emoji: '🍩', name: 'Donat' }, { match: 'b', emoji: '🐻', name: 'Beruang' },
    { match: 'k', emoji: '🦇', name: 'Kelelawar' }, { match: 'k', emoji: '🐈', name: 'Kucing' },
    { match: 'k', emoji: '🐇', name: 'Kelinci' }, { match: 't', emoji: '🥚', name: 'Telur' }
]);

function initCarousel() {
    const track = document.getElementById('carousel-track');
    if (!track) return;

    track.innerHTML = '';
    gameData.forEach((data, index) => {
        const div = document.createElement('div');
        div.className = `target-object shrink-0 w-32 h-32 sm:w-56 sm:h-56 bg-white border-8 border-dashed border-gray-400 rounded-[2rem] shadow-[4px_4px_0_#cbd5e1] flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500 ease-out`;
        div.setAttribute('data-match', data.match);
        div.innerHTML = `
            <span class="text-[5rem] sm:text-[8rem] drop-shadow-xl transform transition-transform hover:scale-110">${data.emoji}</span>
        `;
        track.appendChild(div);
    });

    setTimeout(() => { requestAnimationFrame(() => { updateCarouselPosition(); }); }, 50);

    const swatches = document.querySelectorAll('.letter-swatch');
    swatches.forEach(swatch => {
        swatch.addEventListener('touchstart', handleDragStart, { passive: false });
        swatch.addEventListener('mousedown', handleDragStart);
    });
}

function updateCarouselPosition() {
    if (currentIndex >= gameData.length) {
        endGame(true);
        return;
    }

    const items = document.querySelectorAll('.target-object');
    const sliderContainer = document.getElementById('slider-container');
    const track = document.getElementById('carousel-track');

    if (!items || items.length === 0 || currentIndex >= items.length || !sliderContainer || !track) return;

    const activeItem = items[currentIndex];
    if (!activeItem) return;

    items.forEach((item, index) => {
        if (index === currentIndex) {
            item.classList.remove('scale-75', 'opacity-50', 'blur-[2px]', 'pointer-events-none');
            item.classList.add('scale-100', 'opacity-100', 'z-10');
            item.classList.remove('border-gray-400');
            item.classList.add('border-blue-400');
        } else {
            item.classList.add('scale-75', 'opacity-50', 'blur-[2px]', 'pointer-events-none');
            item.classList.remove('scale-100', 'opacity-100', 'z-10');
            item.classList.remove('border-blue-400');
            item.classList.add('border-gray-400');
        }
    });

    const containerCenter = sliderContainer.offsetWidth / 2;
    const itemCenter = activeItem.offsetLeft + (activeItem.offsetWidth / 2);
    const scrollAmount = containerCenter - itemCenter;

    track.style.transform = `translateX(${scrollAmount}px)`;
}

function handleDragStart(e) {
    e.preventDefault();
    activeSwatch = e.target;
    const eventProps = e.type.includes('mouse') ? e : e.touches[0];

    dragClone = activeSwatch.cloneNode(true);
    dragClone.style.position = 'fixed';
    dragClone.style.zIndex = '9999';
    dragClone.style.pointerEvents = 'none';
    dragClone.style.transform = 'scale(1.4) rotate(-5deg)';
    dragClone.style.opacity = '0.9';

    moveClone(eventProps.clientX, eventProps.clientY);
    document.body.appendChild(dragClone);

    document.addEventListener('touchmove', handleDragMove, { passive: false });
    document.addEventListener('touchend', handleDragEnd);
    document.addEventListener('mousemove', handleDragMove);
    document.addEventListener('mouseup', handleDragEnd);
}

function moveClone(x, y) {
    if (!dragClone) return;
    const width = dragClone.offsetWidth || 64;
    const height = dragClone.offsetHeight || 64;
    dragClone.style.left = (x - width / 2) + 'px';
    dragClone.style.top = (y - height / 2) + 'px';
}

function handleDragMove(e) {
    if (!dragClone) return;
    e.preventDefault();

    const eventProps = e.type.includes('mouse') ? e : e.touches[0];
    moveClone(eventProps.clientX, eventProps.clientY);

    const elemBelow = document.elementFromPoint(eventProps.clientX, eventProps.clientY);
    const targetBelow = elemBelow ? elemBelow.closest('.target-object') : null;

    const currentTargets = document.querySelectorAll('.target-object');
    const activeTarget = currentTargets[currentIndex];

    currentTargets.forEach(t => t.classList.remove('scale-110', 'bg-yellow-50', 'border-yellow-400'));

    if (activeTarget && targetBelow && !targetBelow.classList.contains('matched') && targetBelow === activeTarget) {
        targetBelow.classList.add('scale-110', 'bg-yellow-50', 'border-yellow-400');
    }
}

function handleDragEnd(e) {
    if (!dragClone) return;

    const eventProps = e.type.includes('mouse') ? e : e.changedTouches[0];
    const elemBelow = document.elementFromPoint(eventProps.clientX, eventProps.clientY);
    const targetBelow = elemBelow ? elemBelow.closest('.target-object') : null;
    const currentTargets = document.querySelectorAll('.target-object');
    const activeTarget = currentTargets[currentIndex];

    currentTargets.forEach(t => t.classList.remove('scale-110', 'bg-yellow-50', 'border-yellow-400'));

    if (activeTarget && targetBelow && !targetBelow.classList.contains('matched') && targetBelow === activeTarget) {
        const draggedLetter = activeSwatch.getAttribute('data-letter');
        const requiredLetter = targetBelow.getAttribute('data-match');

        if (draggedLetter === requiredLetter) {
            targetBelow.classList.add('matched', 'pop');
            targetBelow.classList.remove('border-dashed');
            targetBelow.style.backgroundColor = '#a7f3d0';
            targetBelow.style.borderColor = '#059669';

            targetBelow.innerHTML = `
                <span class="text-emerald-700 text-2xl sm:text-4xl font-black drop-shadow-[2px_2px_0_white] text-center leading-tight">Hebat!</span>
                <span class="text-3xl sm:text-5xl mt-1 sm:mt-2 drop-shadow-md">✔️</span>
            `;

            score += 5;
            updateStatsUI();
            gameHistory.push({
                name: gameData[currentIndex].name,
                emoji: gameData[currentIndex].emoji,
                targetLetter: gameData[currentIndex].match,
                mistakes: mistakesOnCurrent
            });

            currentIndex++;
            mistakesOnCurrent = 0;

            setTimeout(() => { updateCarouselPosition(); }, 800);
        } else {
            targetBelow.classList.add('shake');
            setTimeout(() => { targetBelow.classList.remove('shake'); }, 400);

            lives--;
            mistakesOnCurrent++;
            updateStatsUI();

            if (lives <= 0) {
                setTimeout(() => { endGame(false); }, 500);
            }
        }
    }

    dragClone.remove();
    dragClone = null;
    activeSwatch = null;

    document.removeEventListener('touchmove', handleDragMove);
    document.removeEventListener('touchend', handleDragEnd);
    document.removeEventListener('mousemove', handleDragMove);
    document.removeEventListener('mouseup', handleDragEnd);
}
