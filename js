document.addEventListener("DOMContentLoaded", function () {
    // Плавное появление блоков при прокрутке
    const faders = document.querySelectorAll('.fade-in');
    if ('IntersectionObserver' in window) {
        const appearOptions = { threshold: 0.1, rootMargin: "0px 0px -50px 0px" };
        const appearOnScroll = new IntersectionObserver(function (entries, observer) {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            });
        }, appearOptions);
        faders.forEach(fader => appearOnScroll.observe(fader));
    } else {
        faders.forEach(fader => fader.classList.add('visible'));
    }

    // Движение фонового изображения при прокрутке
    let ticking = false;
    window.addEventListener('scroll', function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
            document.body.style.backgroundPositionY = `${window.scrollY * 0.3}px`;
            ticking = false;
        });
    }, { passive: true });

    // Карусели фотографий «Кто мы?» и «Наставники»
    document.querySelectorAll('[data-slider]').forEach(slider => {
        const media = slider.querySelector('.who__media');
        if (!media) return;
        const images = Array.from(media.querySelectorAll('.media-image'));
        const prev = slider.querySelector('[data-prev]');
        const next = slider.querySelector('[data-next]');
        if (!images.length || !prev || !next) return;
        let index = Math.max(0, images.findIndex(img => img.classList.contains('active')));
        images.forEach((img, i) => img.classList.toggle('active', i === index));
        const show = direction => {
            images[index].classList.remove('active');
            index = (index + direction + images.length) % images.length;
            images[index].classList.add('active');
        };
        prev.addEventListener('click', () => show(-1));
        next.addEventListener('click', () => show(1));
    });

    // Карусель событий на странице «Десанты».
    // Для каждого региона всегда подготовлено 5 карточек; одновременно видны 3.
    const track = document.getElementById('events-track');
    if (track) {
        const makePlaceholder = () => ({
            city: 'Скоро здесь появится новое событие',
            school: 'Информация уточняется',
            date: 'Следите за обновлениями',
            placeholder: true
        });

        // В исходном проекте были заполнены только 3, 2 и 1 события.
        // Недостающие карточки оставлены честными заглушками, а не выдуманными мероприятиями.
        const data = {
            zabaykalsky: [
                { city: 'Чита', school: 'Школа №22, 5 класс', date: '15:00, 16 сентября' },
                { city: 'Чита', school: 'Лицей №3, 10 класс', date: '12:30, 17 сентября' },
                { city: 'Борзя', school: 'Школа №5, 7 класс', date: '17:45, 18 сентября' },
                makePlaceholder(), makePlaceholder()
            ],
            murmansk: [
                { city: 'Мончегорск', school: 'Гимназия №1, 8 класс', date: '10:00, 20 сентября' },
                { city: 'Никель', school: 'Школа №20, 9 класс', date: '14:00, 21 сентября' },
                makePlaceholder(), makePlaceholder(), makePlaceholder()
            ],
            krasnoyarsk: [
                { city: 'Норильск', school: 'Школа №14, 11 класс', date: '11:00, 25 сентября' },
                makePlaceholder(), makePlaceholder(), makePlaceholder(), makePlaceholder()
            ]
        };

        const maxVisibleCards = 3;
        const stepCount = 1;
        let currentIndex = 0;
        let currentRegionData = [];
        const viewport = track.parentElement;
        const prevEvent = document.getElementById('prev-event');
        const nextEvent = document.getElementById('next-event');

        function getStepSize() {
            const firstCard = track.querySelector('.event-card');
            if (!firstCard) return 0;
            const styles = getComputedStyle(track);
            const gap = parseFloat(styles.columnGap || styles.gap) || 0;
            return firstCard.getBoundingClientRect().width + gap;
        }

        function getVisibleCards() {
            const firstCard = track.querySelector('.event-card');
            if (!firstCard || !viewport) return 1;
            const styles = getComputedStyle(track);
            const gap = parseFloat(styles.columnGap || styles.gap) || 0;
            const cardWidth = firstCard.getBoundingClientRect().width;
            // На широком экране видно три карточки, на узком — столько,
            // сколько реально помещается без сжатия содержимого.
            return Math.max(1, Math.min(maxVisibleCards,
                Math.floor((viewport.clientWidth + gap) / (cardWidth + gap))));
        }

        function updateCarousel() {
            const maxIndex = Math.max(0, currentRegionData.length - getVisibleCards());
            currentIndex = Math.max(0, Math.min(currentIndex, maxIndex));
            track.style.transform = `translateX(-${currentIndex * getStepSize()}px)`;
            if (prevEvent) prevEvent.disabled = currentIndex === 0;
            if (nextEvent) nextEvent.disabled = currentIndex >= maxIndex;
        }

        function renderCards(events) {
            track.replaceChildren();
            currentRegionData = events;

            events.forEach((event) => {
                const card = document.createElement('article');
                card.className = event.placeholder ? 'event-card event-card--placeholder' : 'event-card';

                const city = document.createElement('p');
                city.className = 'event-card__city';
                city.textContent = event.city;

                const school = document.createElement('p');
                school.className = 'event-card__school';
                school.textContent = event.school;

                const date = document.createElement('p');
                date.className = 'event-card__date';
                date.textContent = event.date;

                card.append(city, school, date);
                track.appendChild(card);
                currentIndex = 1;
            });

            requestAnimationFrame(updateCarousel);
        }

        document.querySelectorAll('.region-radio').forEach((radio) => {
            radio.addEventListener('change', () => {
                if (radio.checked) renderCards(data[radio.value] || []);
            });
        });

        if (prevEvent) {
            prevEvent.addEventListener('click', () => {
                currentIndex = Math.max(0, currentIndex - stepCount);
                updateCarousel();
            });
        }
        if (nextEvent) {
            nextEvent.addEventListener('click', () => {
                const maxIndex = Math.max(0, currentRegionData.length - getVisibleCards());
                currentIndex = Math.min(maxIndex, currentIndex + stepCount);
                updateCarousel();
            });
        }

        const firstRadio = document.querySelector('.region-radio');
        if (firstRadio) {
            firstRadio.checked = true;
            renderCards(data[firstRadio.value] || []);
        }

        // Пересчитываем шаг после изменения ширины контейнера, не меняя число видимых карточек.
        if ('ResizeObserver' in window && viewport) {
            const resizeObserver = new ResizeObserver(updateCarousel);
            resizeObserver.observe(viewport);
        } else {
            window.addEventListener('resize', updateCarousel);
        }
    }

    // Проверка регистрации
const form = document.getElementById('reg-form');

if (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault();

        // Обязательные поля
        const ids = [
            'region',
            'school',
            'class',
            'children',
            'contacts'
        ];

        // Проверяем, заполнены ли все поля
        const hasEmptyField = ids.some(id => {
            const field = document.getElementById(id);
            return !field || !field.value.trim();
        });

        // Проверяем количество детей
        const childrenField = document.getElementById('children');
        const childrenValue = childrenField
            ? childrenField.valueAsNumber
            : NaN;

        const invalidChildrenCount =
            !Number.isInteger(childrenValue) ||
            childrenValue < 1;

        // Проверяем согласие на обработку данных
        const agree = document.getElementById('agree');

        // Переход на страницу результата
        if (
            hasEmptyField ||
            invalidChildrenCount ||
            !agree ||
            !agree.checked
        ) {
            window.location.href = 'error.html';
            return;
        }

        window.location.href = 'success.html';
    });
}
});
