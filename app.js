// Service Worker'ı kaydet
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(function(registration) {
        console.log('Service Worker başarıyla kaydedildi:', registration);
    }).catch(function(error) {
        console.log('Service Worker kaydı başarısız:', error);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const b12Reminder = {
        card: document.getElementById('b12-reminder'),
        text: document.querySelector('#b12-reminder .reminder-text'),
        button: document.querySelector('#b12-reminder .take-button'),
    };
    const dVitaminReminder = {
        card: document.getElementById('d-vitamin-reminder'),
        text: document.querySelector('#d-vitamin-reminder .reminder-text'),
        button: document.querySelector('#d-vitamin-reminder .take-button'),
    };
    const permissionButton = document.getElementById('notification-permission');


    // Bildirim izni isteme butonu
    permissionButton.addEventListener('click', () => {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                alert('Bildirimlere izin verildi!');
                permissionButton.style.display = 'none';
                initialize(); // İzin verildikten sonra başlat
            } else {
                alert('Bildirimler olmadan hatırlatma yapamayız :(');
            }
        });
    });

    function showNotification(vitaminName, bodyText) {
        if (Notification.permission === 'granted') {
            navigator.serviceWorker.ready.then(registration => {
                registration.showNotification(vitaminName, {
                    body: bodyText,
                    icon: 'images/icon-192.png', // Bir ikon dosyası ekleyebilirsin
                    vibrate: [200, 100, 200], // Titreşim deseni
                });
            });
        }
    }

    function handleTakeVitamin(event) {
        const vitamin = event.target.dataset.vitamin;
        const now = new Date().getTime();

        if (vitamin === 'b12') {
            localStorage.setItem('lastB12', now);
        } else if (vitamin === 'd') {
            localStorage.setItem('lastD', now);
        }

        checkReminders(); // Ekranı güncelle
    }

    b12Reminder.button.addEventListener('click', handleTakeVitamin);
    dVitaminReminder.button.addEventListener('click', handleTakeVitamin);

    function checkReminders() {
        const now = new Date().getTime();
        const oneDay = 24 * 60 * 60 * 1000;

        // B12 Kontrolü (2 günde bir)
        const lastB12 = localStorage.getItem('lastB12');
        if (!lastB12 || (now - parseInt(lastB12) > 2 * oneDay)) {
            b12Reminder.text.textContent = "B12 vitaminini içme zamanı!";
            b12Reminder.button.style.display = 'block';
            showNotification('Vitamin Zamanı!', 'Bugün B12 vitaminini içmeyi unutma!');
        } else {
            const nextB12 = new Date(parseInt(lastB12) + 2 * oneDay);
            b12Reminder.text.textContent = `B12 için sonraki tarih: ${nextB12.toLocaleDateString()}`;
            b12Reminder.button.style.display = 'none';
        }

        // D Vitamini Kontrolü (5 günde bir)
        const lastD = localStorage.getItem('lastD');
        if (!lastD || (now - parseInt(lastD) > 5 * oneDay)) {
            dVitaminReminder.text.textContent = "D vitaminini içme zamanı!";
            dVitaminReminder.button.style.display = 'block';
            showNotification('Vitamin Zamanı!', 'Bugün D vitaminini içmeyi unutma!');
        } else {
            const nextD = new Date(parseInt(lastD) + 5 * oneDay);
            dVitaminReminder.text.textContent = `D Vitamini için sonraki tarih: ${nextD.toLocaleDateString()}`;
            dVitaminReminder.button.style.display = 'none';
        }
    }

    function initialize() {
        // Sayfa yüklendiğinde kontrolleri başlat
        if (Notification.permission === 'granted') {
            permissionButton.style.display = 'none';
            checkReminders();
        } else {
            permissionButton.style.display = 'block';
        }
    }

    initialize();
});

// Örnek: Vitamin içildiğinde tarihi güncellemek için konsoldan çağırabilirsiniz.
// localStorage.setItem('lastB12', new Date().getTime());
// localStorage.setItem('lastD', new Date().getTime());
// Verileri sıfırlamak için:
// localStorage.clear();