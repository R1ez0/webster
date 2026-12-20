const ICONS = { 1: '</>', 2: '{ }', 3: 'Aa' };
const REQUEST_TIMEOUT = 60000;

const grid = document.getElementById('coursesGrid');
const loader = document.getElementById('coursesLoader');
const errorBox = document.getElementById('coursesError');
const errorText = document.getElementById('coursesErrorText');
const countLabel = document.getElementById('coursesCount');
const courseSelect = document.getElementById('course');
const form = document.getElementById('applyForm');
const submitBtn = document.getElementById('submitBtn');
const successBox = document.getElementById('successBox');
const successText = document.getElementById('successText');

function showToast(text, type) {
    const toast = document.createElement('div');
    toast.className = 'toast toast--' + (type || 'info');
    toast.textContent = text;
    document.getElementById('toasts').appendChild(toast);
    setTimeout(function () {
        toast.remove();
    }, 5000);
}

async function request(path, options) {
    const controller = new AbortController();
    const timer = setTimeout(function () {
        controller.abort();
    }, REQUEST_TIMEOUT);
    try {
        const response = await fetch(API_URL + path, Object.assign({ signal: controller.signal }, options));
        let data = null;
        try {
            data = await response.json();
        } catch (e) {
            data = null;
        }
        if (!response.ok) {
            let message = 'Ошибка сервера (' + response.status + ')';
            if (data && data.error) {
                message = data.error;
            }
            throw new Error(message);
        }
        return data;
    } catch (error) {
        if (error.name === 'AbortError') {
            throw new Error('Сервер не отвечает. Попробуйте ещё раз через минуту');
        }
        if (error instanceof TypeError) {
            throw new Error('Нет связи с сервером. Проверьте подключение к интернету');
        }
        throw error;
    } finally {
        clearTimeout(timer);
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text == null ? '' : String(text);
    return div.innerHTML;
}

function formatPrice(value) {
    return Number(value).toLocaleString('ru-RU') + ' ₸';
}

function renderCourses(courses) {
    grid.innerHTML = '';
    courses.forEach(function (course) {
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML =
            '<div class="card__top card__top--' + course.category_id + '">' + escapeHtml(ICONS[course.category_id] || '</>') + '</div>' +
            '<div class="card__body">' +
            '<h3>' + escapeHtml(course.title) + '</h3>' +
            '<p>' + escapeHtml(course.description) + '</p>' +
            '<div class="card__meta">' +
            '<span>' + course.weeks + ' недель · <span class="card__price">' + formatPrice(course.price) + '</span></span>' +
            '<button class="card__link" type="button" data-course="' + course.id + '">Записаться</button>' +
            '</div></div>';
        grid.appendChild(card);
    });
    countLabel.textContent = 'Всего курсов: ' + courses.length;
}

function fillCourseSelect(courses) {
    courseSelect.innerHTML = '<option value="">Выберите курс</option>';
    courses.forEach(function (course) {
        const option = document.createElement('option');
        option.value = course.id;
        option.textContent = course.title;
        courseSelect.appendChild(option);
    });
}

async function loadCourses() {
    loader.hidden = false;
    errorBox.hidden = true;
    grid.innerHTML = '';
    countLabel.textContent = '';
    try {
        const courses = await request('/courses');
        renderCourses(courses);
        fillCourseSelect(courses);
    } catch (error) {
        errorText.textContent = 'Не удалось загрузить курсы. ' + error.message;
        errorBox.hidden = false;
        courseSelect.innerHTML = '<option value="">Курсы недоступны</option>';
        showToast(error.message, 'error');
    } finally {
        loader.hidden = true;
    }
}

function setFieldError(input, message) {
    const field = input.closest('.field');
    field.classList.toggle('field--error', Boolean(message));
    field.querySelector('.field__error').textContent = message || '';
}

function validateForm() {
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    let valid = true;

    if (name.length < 2) {
        setFieldError(form.name, 'Введите имя');
        valid = false;
    } else {
        setFieldError(form.name, '');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setFieldError(form.email, 'Нужен адрес вида anna@mail.ru');
        valid = false;
    } else {
        setFieldError(form.email, '');
    }

    if (!form.course.value) {
        setFieldError(form.course, 'Выберите курс');
        valid = false;
    } else {
        setFieldError(form.course, '');
    }

    const agreeError = document.getElementById('agreeError');
    if (!document.getElementById('agree').checked) {
        agreeError.textContent = 'Нужно согласие на обработку данных';
        valid = false;
    } else {
        agreeError.textContent = '';
    }
    return valid;
}

async function submitForm(event) {
    event.preventDefault();
    if (!validateForm()) {
        return;
    }
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner spinner--small"></span> Отправляем…';
    try {
        const result = await request('/applications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: form.name.value.trim(),
                email: form.email.value.trim(),
                message: form.message.value.trim(),
                course_id: Number(form.course.value)
            })
        });
        successText.textContent = result.name + ', ваша заявка №' + result.id + ' на курс «' + result.course + '» принята. Мы свяжемся с вами в течение рабочего дня.';
        form.hidden = true;
        successBox.hidden = false;
        showToast('Заявка №' + result.id + ' сохранена', 'success');
    } catch (error) {
        showToast('Заявка не отправлена: ' + error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить заявку';
    }
}

document.getElementById('againBtn').addEventListener('click', function () {
    form.reset();
    successBox.hidden = true;
    form.hidden = false;
});

grid.addEventListener('click', function (event) {
    const button = event.target.closest('[data-course]');
    if (!button) {
        return;
    }
    courseSelect.value = button.dataset.course;
    setFieldError(courseSelect, '');
    document.getElementById('contacts').scrollIntoView({ behavior: 'smooth' });
});

const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', function () {
    const open = nav.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', function (event) {
    if (event.target.matches('a')) {
        nav.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
    }
});

const modal = document.getElementById('loginModal');
document.querySelectorAll('[data-open-login]').forEach(function (button) {
    button.addEventListener('click', function () {
        modal.hidden = false;
    });
});
modal.addEventListener('click', function (event) {
    if (event.target === modal || event.target.matches('[data-close-login]')) {
        modal.hidden = true;
    }
});
document.getElementById('loginBtn').addEventListener('click', function () {
    modal.hidden = true;
    showToast('Личный кабинет появится в следующей версии', 'info');
});

window.addEventListener('offline', function () {
    showToast('Пропало подключение к интернету', 'error');
});
window.addEventListener('online', function () {
    showToast('Подключение восстановлено', 'success');
});

document.getElementById('retryBtn').addEventListener('click', loadCourses);
form.addEventListener('submit', submitForm);
loadCourses();
