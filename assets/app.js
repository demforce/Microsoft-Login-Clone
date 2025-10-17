document.addEventListener('DOMContentLoaded', () => {
    const unReq = "Non è stato possibile trovare un account con il nome utente specificato. Provare a usare un altro nome o creare un nuovo account Microsoft.";
    const pwdReq = "Immettere la password.";
    const unameInp = document.getElementById('inp_uname');
    const pwdInp = document.getElementById('inp_pwd');
    const views = {
        uname: document.getElementById('section_uname'),
        pwd: document.getElementById('section_pwd')
    };
    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const prefersReducedMotion = () => reduceMotionQuery.matches;

    let view = 'uname';
    let isAnimating = false;
    let unameVal = false;
    let pwdVal = false;

    const identityTargets = document.querySelectorAll('.user-identity');
    const form = document.getElementById('sign_form');
    const signInButton = document.getElementById('btn_sig');

    const syncIdentity = () => {
        identityTargets.forEach((target) => {
            target.textContent = unameInp.value;
        });
    };

    const focusFirstInput = (nextKey) => {
        const container = views[nextKey];
        if (!container) {
            return;
        }
        const primaryField = container.querySelector('input[type="text"], input[type="email"], input[type="password"]') ||
            container.querySelector('button') ||
            container.querySelector('input, button');
        if (primaryField) {
            window.requestAnimationFrame(() => {
                primaryField.focus();
            });
        }
    };

    const resetTransientClasses = (el) => {
        if (!el) {
            return;
        }
        el.classList.remove('is-enter-left', 'is-enter-right', 'is-exit-left', 'is-exit-right', 'is-layered');
    };

    const switchView = (nextKey, direction = 'forward') => {
        if (nextKey === view || !views[nextKey] || isAnimating) {
            return;
        }

        const currentKey = view;
        const currentView = views[currentKey];
        const nextView = views[nextKey];
        const exitClass = direction === 'backward' ? 'is-exit-right' : 'is-exit-left';
        const enterClass = direction === 'backward' ? 'is-enter-left' : 'is-enter-right';

        view = nextKey;

        const runFocus = () => focusFirstInput(nextKey);

        if (prefersReducedMotion()) {
            if (currentView) {
                currentView.classList.remove('is-active');
                resetTransientClasses(currentView);
            }
            nextView.classList.add('is-active');
            resetTransientClasses(nextView);
            runFocus();
            return;
        }

        isAnimating = true;

        if (currentView) {
            currentView.classList.add('is-layered');
        }
        nextView.classList.add('is-layered', enterClass);

        // force reflow before toggling into the active state so the browser honors the start transform
        void nextView.offsetWidth;
        nextView.classList.add('is-active');

        window.requestAnimationFrame(() => {
            if (currentView) {
                currentView.classList.add(exitClass);
                currentView.classList.remove('is-active');
            }
            nextView.classList.remove(enterClass);
        });

        const fallbackTimer = window.setTimeout(() => {
            resetTransientClasses(nextView);
            if (currentView) {
                currentView.classList.remove('is-active');
                resetTransientClasses(currentView);
            }
            isAnimating = false;
            runFocus();
        }, 450);

        if (currentView) {
            currentView.addEventListener('transitionend', function handleCurrentEnd(evt) {
                if (evt.propertyName !== 'transform') {
                    return;
                }
                window.clearTimeout(fallbackTimer);
                resetTransientClasses(currentView);
                currentView.removeEventListener('transitionend', handleCurrentEnd);
                isAnimating = false;
            }, { once: true });
        } else {
            window.clearTimeout(fallbackTimer);
            isAnimating = false;
        }

        nextView.addEventListener('transitionend', function handleNextEnd(evt) {
            if (evt.propertyName !== 'transform') {
                return;
            }
            window.clearTimeout(fallbackTimer);
            resetTransientClasses(nextView);
            nextView.removeEventListener('transitionend', handleNextEnd);
            runFocus();
        }, { once: true });
    };

    const setUnameValidity = (valid) => {
        const message = document.getElementById('error_uname');
        if (!valid) {
            message.innerText = unReq;
            unameInp.classList.add('error-inp');
            unameVal = false;
        } else {
            message.innerText = "";
            unameInp.classList.remove('error-inp');
            unameVal = true;
        }
    };

    const setPwdValidity = (valid) => {
        const message = document.getElementById('error_pwd');
        if (!valid) {
            message.innerText = pwdReq;
            pwdInp.classList.add('error-inp');
            pwdVal = false;
        } else {
            message.innerText = "";
            pwdInp.classList.remove('error-inp');
            pwdVal = true;
        }
    };

    const validate = () => {
        if (view === 'uname') {
            setUnameValidity(unameInp.value.trim() !== "");
            return unameVal;
        }
        if (view === 'pwd') {
            setPwdValidity(pwdInp.value.trim() !== "");
            return pwdVal;
        }
        return false;
    };

    const goToPasswordView = () => {
        if (validate()) {
            syncIdentity();
            switchView('pwd', 'forward');
            signInButton.disabled = false;
        }
    };

    form.addEventListener('submit', (event) => {
        if (view === 'uname') {
            event.preventDefault();
            goToPasswordView();
            return;
        }
        if (!validate()) {
            event.preventDefault();
            return;
        }
        signInButton.disabled = true;
    });

    document.querySelector('.back').addEventListener('click', () => {
        switchView('uname', 'backward');
        signInButton.disabled = false;
    });

    unameInp.addEventListener('input', () => {
        if (view === 'uname') {
            setUnameValidity(unameInp.value.trim() !== "");
        }
    });

    pwdInp.addEventListener('input', () => {
        if (view === 'pwd') {
            setPwdValidity(pwdInp.value.trim() !== "");
        }
        signInButton.disabled = false;
    });

    focusFirstInput(view);
});
