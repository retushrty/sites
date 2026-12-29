const WRONG_LINES = ["Мяу, не угадала 😼 Попробуй ещё!", "Хм, почти... нет, не почти 🙈", "Котик качает головой. Ещё раз ❤️", "Не совсем... Ты же помнишь, правда? ❤️"];
const SAVE_KEY = "quest2";
let solvedFlag = false, selectedCard = null, dragStart = null;

function shuffleArr(a) {
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}
function loadProgress() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
function saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ q: currentQuestion, letters: collectedLetters, solved: solvedFlag })); } catch (e) {}
}
function showReopen() { const b = document.getElementById("reopenLetter"); if (b) b.hidden = false; }
function markSolved() { solvedFlag = true; saveProgress(); showReopen(); }
const questions = [

    {
        question:
            "Как всё-таки получилось, что мы начали общаться?",

        answers: [
            "Мы случайно оказались соседями",
            "Мансур предложил мне сесть с тобой",
            "Ты сама подошла ко мне",
            "Камиль предложил мне сесть с тобой"
        ],

        correct: 1,
        letter: "Ю"
    },

    {
        question:
            "для чего я тебе написал 15 октября?",

        answers: [
            "что то про мансура",
            "скинуть ответы",
            "о херне несвязной",
            "а сколько у тебя розеток дома?"
        ],

        correct: 1,
        letter: "Л"
    },

    {
        question:
            "Какого числа мы начали встречаться?",

        answers: [
            "07.09.26",
            "09.09.26",
            "11.09.26, конечно ты знаешь но число 11 тебе еще понадобится",
            "13.09.26"
        ],

        correct: 2,
        letter: "Б"
    },

    {
        question:
            "мой рабочий вес на жимпе гантелей?",

        answers: [
            "10",
            "20",
            "14",
            "12"
        ],

        correct: 2,
        letter: "Ю"
    },

    {
        question:
            "Что ты очень часто просила меня сделать?",

        answers: [
            "Пойти с тобой гулять",
            "Приготовить тебе что-нибудь",
            "Накачаться",
            "Посмотреть с тобой фильм"
        ],

        correct: 2,
        letter: "Л"
    }

];


let currentQuestion = 0;

let collectedLetters = [];

let draggedLetter = null;

let pointerDragging = false;

const questionNumber =
    document.getElementById("questionNumber");

const question =
    document.getElementById("question");

const answers =
    document.getElementById("answers");

const answerMessage =
    document.getElementById("answerMessage");

const progressDots =
    document.querySelectorAll(".progress-dot");

const letters =
    document.getElementById("letters");

const lettersSection =
    document.getElementById("lettersSection");

const quiz =
    document.getElementById("quiz");

const wordSection =
    document.getElementById("wordSection");

const dragWord =
    document.getElementById("dragWord");

const checkWordButton =
    document.getElementById("checkWordButton");

const wordMessage =
    document.getElementById("wordMessage");

const successSection =
    document.getElementById("successSection");


function showQuestion() {

    const current =
        questions[currentQuestion];

    questionNumber.textContent =
        `Вопрос ${currentQuestion + 1} из ${questions.length}`;

    question.textContent =
        current.question;

    answers.innerHTML = "";

    answerMessage.textContent = "";


    progressDots.forEach(
        (dot, index) => {

            dot.classList.toggle(
                "active",
                index === currentQuestion
            );

        }
    );


    shuffleArr(current.answers.map((text, i) => ({ text, ok: i === current.correct }))).forEach(
        (item) => {
            const answer = item.text, index = item.ok;

            const button =
                document.createElement("button");

            button.classList.add(
                "answer-button"
            );

            button.textContent =
                answer;


            button.addEventListener(
                "click",
                () => {

                    checkAnswer(
                        index,
                        button
                    );

                }
            );


            answers.appendChild(
                button
            );

        }
    );
}


function checkAnswer(
    selectedAnswer,
    clickedButton
) {

    const current =
        questions[currentQuestion];

    const allButtons =
        document.querySelectorAll(
            ".answer-button"
        );


    if (selectedAnswer === true) {


        allButtons.forEach(
            button => {

                button.disabled = true;

            }
        );

        clickedButton.classList.add(
            "correct"
        );


        answerMessage.textContent =
            "Правильно ❤️";



        collectedLetters.push(
            current.letter
        );


        showLetter(
            current.letter
        );


        setTimeout(
            () => {

                currentQuestion++;
                saveProgress();


                if (
                    currentQuestion <
                    questions.length
                ) {

                    showQuestion();

                } else {

                    finishQuiz();

                }

            },
            1200
        );

    }
    else {

        clickedButton.classList.add(
            "wrong"
        );


        answerMessage.textContent = WRONG_LINES[Math.floor(Math.random() * WRONG_LINES.length)];


        setTimeout(
            () => {

                clickedButton.classList.remove(
                    "wrong"
                );

                answerMessage.textContent = "";

            },
            900
        );

    }
}

function showLetter(letter) {

    const letterCard =
        document.createElement("div");


    letterCard.classList.add(
        "letter-card"
    );


    letterCard.textContent =
        letter;


    letters.appendChild(
        letterCard
    );


    lettersSection.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


function finishQuiz() {

    setTimeout(
        () => {

            quiz.style.display =
                "none";


            wordSection.style.display =
                "block";


            createDraggableLetters();


            wordSection.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        },
        700
    );
}

function createDraggableLetters() {

    dragWord.innerHTML = "";



    const shuffledLetters =
        [...collectedLetters];



    do { shuffleArr(shuffledLetters); } while (shuffledLetters.join("") === "ЛЮБЛЮ");



    shuffledLetters.forEach(
        (letter) => {

            const card =
                document.createElement("div");


            card.classList.add(
                "drag-letter"
            );


            card.textContent =
                letter;


            card.draggable = false;


            card.addEventListener(
                "dragstart",
                () => {

                    draggedLetter =
                        card;


                    card.classList.add(
                        "dragging"
                    );

                }
            );


            card.addEventListener(
                "dragend",
                () => {

                    card.classList.remove(
                        "dragging"
                    );


                    draggedLetter =
                        null;

                }
            );


            card.addEventListener(
                "pointerdown",
                startPointerDrag
            );


            dragWord.appendChild(
                card
            );

        }
    );
}

dragWord.addEventListener(
    "dragover",
    event => {

        event.preventDefault();


        if (!draggedLetter) {
            return;
        }


        const target =
            getLetterAfterPointer(
                event.clientX,
                event.clientY
            );

        if (
            target &&
            target !== draggedLetter
        ) {

            placeDragged(target, event.clientX, event.clientY);

        }

    }
);


function startPointerDrag(event) {

    if (
        event.pointerType === "mouse" &&
        event.button !== 0
    ) {
        return;
    }


    draggedLetter =
        event.currentTarget;


    pointerDragging =
        true;


    draggedLetter.classList.add(
        "dragging"
    );


    event.currentTarget.setPointerCapture(
        event.pointerId
    );


    event.preventDefault();
}

document.addEventListener(
    "pointermove",
    event => {

        if (
            !pointerDragging ||
            !draggedLetter
        ) {
            return;
        }


        const target =
            getLetterAfterPointer(
                event.clientX,
                event.clientY
            );


        if (
            target &&
            target !== draggedLetter
        ) {

            placeDragged(target, event.clientX, event.clientY);

        }

    }
);

document.addEventListener(
    "pointerup",
    () => {

        if (!pointerDragging) {
            return;
        }


        pointerDragging =
            false;


        if (draggedLetter) {

            draggedLetter.classList.remove(
                "dragging"
            );

        }


        draggedLetter =
            null;

    }
);

function getLetterAfterPointer(
    x,
    y
) {

    const cards =
        [
            ...dragWord.querySelectorAll(
                ".drag-letter:not(.dragging)"
            )
        ];


    let closest = null;

    let closestDistance =
        Infinity;

    cards.forEach(
        card => {

            const rect =
                card.getBoundingClientRect();


            const centerX =
                rect.left +
                rect.width / 2;


            const centerY =
                rect.top +
                rect.height / 2;


            const distance =
                Math.hypot(
                    x - centerX,
                    y - centerY
                );


            if (
                distance <
                closestDistance
            ) {

                closestDistance =
                    distance;


                closest =
                    card;

            }

        }
    );


    return closest;
}


checkWordButton.addEventListener(
    "click",
    checkFinalWord
);


function checkFinalWord() {

    const currentOrder =
        [
            ...dragWord.querySelectorAll(
                ".drag-letter"
            )
        ]
        .map(
            card => card.textContent
        )
        .join("");

    const correctWord =
        "ЛЮБЛЮ";

    if (
        currentOrder ===
        correctWord
    ) {

        wordMessage.textContent = "";


        wordSection.style.display =
            "none";


        successSection.style.display = "block";
        markSolved();


        successSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

        window.setTimeout(() => {
            if (typeof window.startCatFinale === "function") {
                window.startCatFinale();
            }
        }, 900);

    }

    else {

        wordMessage.textContent =
            "Почти... Попробуй поменять буквы местами ❤️";


        dragWord.classList.remove(
            "wrong-order"
        );

        void dragWord.offsetWidth;


        dragWord.classList.add(
            "wrong-order"
        );

    }
}


function placeDragged(target, x, y) {
    const r = target.getBoundingClientRect();
    const after = y > r.bottom || (y >= r.top && x > r.left + r.width / 2);
    dragWord.insertBefore(draggedLetter, after ? target.nextSibling : target);
}
function toggleSelect(card) {
    if (!selectedCard) { selectedCard = card; card.classList.add("selected"); return; }
    if (selectedCard === card) { card.classList.remove("selected"); selectedCard = null; return; }
    const a = selectedCard, aNext = a.nextSibling;
    a.classList.remove("selected"); selectedCard = null;
    if (aNext === card) dragWord.insertBefore(card, a);
    else { dragWord.insertBefore(a, card); dragWord.insertBefore(card, aNext); }
}
dragWord.addEventListener("pointerdown", e => { dragStart = { x: e.clientX, y: e.clientY, moved: false }; }, true);
document.addEventListener("pointermove", e => {
    if (dragStart && Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 8) dragStart.moved = true;
}, true);
document.addEventListener("pointerup", () => {
    if (pointerDragging && draggedLetter && dragStart && !dragStart.moved) toggleSelect(draggedLetter);
}, true);
document.addEventListener("pointercancel", () => {
    pointerDragging = false;
    if (draggedLetter) draggedLetter.classList.remove("dragging");
    draggedLetter = null;
});

function restoreProgress() {
    if (new URLSearchParams(location.search).has("reset")) { try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem("quest2bonus"); localStorage.removeItem("quest2coupons"); } catch (e) {} }
    const st = loadProgress();
    window.__quest = st;
    if (!st || (!st.solved && !st.q)) { showQuestion(); return; }
    currentQuestion = Math.min(st.q || 0, questions.length);
    collectedLetters = (st.letters || []).slice(0, questions.length);
    collectedLetters.forEach(l => { const c = document.createElement("div"); c.className = "letter-card"; c.textContent = l; letters.appendChild(c); });
    if (st.solved) { solvedFlag = true; quiz.style.display = "none"; successSection.style.display = "block"; showReopen(); return; }
    if (currentQuestion >= questions.length) { quiz.style.display = "none"; wordSection.style.display = "block"; createDraggableLetters(); return; }
    showQuestion();
}
restoreProgress();
document.getElementById("reopenLetter").addEventListener("click", () => window.openLetter && window.openLetter());
(() => {
  const root = document.getElementById('pixelCatWidget');
  if (!root) return;
  const catButton = document.getElementById('pixelCatButton');
  const bubble = document.getElementById('pixelCatBubble');
  const line = document.getElementById('pixelCatLine');
  const count = document.getElementById('pixelCatCount');
  const collection = document.getElementById('pixelCatCollection');
  const list = document.getElementById('pixelCatLines');
  const progress = document.getElementById('pixelCatProgress');
  const meter = document.getElementById('pixelCatMeterFill');
  const collectionButton = document.getElementById('pixelCatCollectionOpen');
  const bubbleClose = document.getElementById('pixelCatBubbleClose');

  const phrases = [
    'Я не слежу. Просто у меня очень подозрительное хобби. 😼',
    'Ой. Ты меня заметила. Давай сделаем вид, что так и было задумано.',
    'создатель этого сайта очень любит тебя',
    'У меня лапки, но даже я знаю: самое интересное иногда спрятано глубже программно ♡',
    'Мяу. Это не просто мяу. Это очень важное мяу. 🐾',
    'Я знаю, чем всё закончится. Но я никому не скажу. 🤫',
    'Шшш. Не говори ему, что я тебе помогаю. 😼',
    'Говорят, коты видят то, чего не видят люди. Например, как он старался над этим сайтом. ♡',
    'Знаешь, кто здесь самый внимательный? Не я. Ты. А я просто красивый.',
    'Если долго смотреть на котика, котик начинает смотреть в ответ.',
    'Ладно, я исчезаю. У котиков тоже есть тайная жизнь.'
  ];
  const discovered = new Set();
  const BONUS_TEXT = "Код принят! Лови виртуальную лапку 🐾 Ты невероятно внимательная.";
  let bonusFound = false;
  // Награда за секретный код.
  const BONUS = {
    coupons: [
      'Вечерняя прогулка вдвоём — маршрут выбираешь ты 🌙',
      'Объятия вне очереди — активируются сразу 🐾',
      'Купон на твоё желание — придумай его сама 💫'
    ]
  };
  const bonusBox = document.getElementById('pixelCatBonus');
  const soundBox = document.getElementById('pixelCatSound');
  let audioCtx = null;
  try { if (localStorage.getItem('quest2sound') === '0') soundBox.checked = false; } catch (e) {}
  soundBox.addEventListener('change', () => { try { localStorage.setItem('quest2sound', soundBox.checked ? '1' : '0'); } catch (e) {} });
  function meow() {
    if (navigator.vibrate) navigator.vibrate(25);
    if (!soundBox.checked) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const t = audioCtx.currentTime, o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.12); o.frequency.exponentialRampToValueAtTime(420, t + 0.32);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34);
      o.connect(g); g.connect(audioCtx.destination); o.start(t); o.stop(t + 0.36);
    } catch (e) {}
  }
  function renderBonus() {
    bonusBox.hidden = !bonusFound;
    if (!bonusFound) return;
    let used = [];
    try { used = JSON.parse(localStorage.getItem('quest2coupons')) || []; } catch (e) {}
    bonusBox.innerHTML = '';
    const add = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text) el.textContent = text; bonusBox.appendChild(el); return el; };
    add('p', 'bonus-title', '🐾 Секретный подарок');
    if (BONUS.image) { const im = add('img', 'bonus-img'); im.src = BONUS.image; im.alt = ''; }
    if (BONUS.audio) { const au = add('audio', 'bonus-audio'); au.controls = true; au.preload = 'none'; au.src = BONUS.audio; }
    if (BONUS.coupons.length) {
      add('p', 'bonus-sub', 'Купоны — нажми, чтобы активировать:');
      BONUS.coupons.forEach((text, i) => {
        const isUsed = used.includes(i);
        const b = add('button', 'coupon' + (isUsed ? ' used' : ''), (isUsed ? '✓ ' : '🎟 ') + text);
        b.type = 'button'; b.disabled = isUsed;
        b.addEventListener('click', () => {
          used.push(i);
          try { localStorage.setItem('quest2coupons', JSON.stringify(used)); } catch (e) {}
          codeMsg.textContent = 'Купон активирован! Покажи этот экран мне 😼';
          renderBonus();
        });
      });
    }
  }
  try { bonusFound = localStorage.getItem("quest2bonus") === "1"; } catch (e) {}
  let lastPhrase = -1;
  let appearTimer = 0;
  let vanishTimer = 0;
  let bubbleTimer = 0;
  let visible = false;
  let vanishing = false;

  function renderCollection() {
    list.innerHTML = '';
    phrases.forEach((phrase, index) => {
      const item = document.createElement('li');
      if (discovered.has(index)) {
        item.className = 'found';
        item.textContent = phrase;
      } else {
        item.className = 'locked';
        item.textContent = `??? Секретная реплика ${index + 1}`;
      }
      list.appendChild(item);
    });
    const bonusItem = document.createElement('li');
    if (bonusFound) { bonusItem.className = 'found'; bonusItem.textContent = BONUS_TEXT; }
    else { bonusItem.className = 'locked'; bonusItem.textContent = '??? Секретный код'; }
    list.appendChild(bonusItem);
    const total = phrases.length + 1, got = discovered.size + (bonusFound ? 1 : 0);
    count.textContent = `${got}/${total}`;
    progress.textContent = `Найдено ${got} из ${total}`;
    meter.style.width = `${(got / total) * 100}%`;
    renderBonus();
  }

  function placeCat() {
    const margin = 18;
    const catW = window.innerWidth < 650 ? 76 : 98;
    const catH = window.innerWidth < 650 ? 82 : 102;
    const maxX = Math.max(margin, window.innerWidth - catW - margin);
    const maxY = Math.max(margin + 35, window.innerHeight - catH - margin - 55);
    const x = margin + Math.random() * Math.max(1, maxX - margin);
    const y = margin + Math.random() * Math.max(1, maxY - margin);
    catButton.style.left = `${x}px`;
    catButton.style.top = `${y}px`;
    catButton.style.right = 'auto';
    catButton.style.bottom = 'auto';

    const bubbleWidth = Math.min(280, window.innerWidth - 24);
    const bubbleHeight = 94;
    const bubbleX = Math.max(12, Math.min(x + catW / 2 - bubbleWidth / 2, window.innerWidth - bubbleWidth - 12));
    const putBelow = y < bubbleHeight + 24;
    bubble.classList.toggle('bubble-below', putBelow);
    bubble.style.left = `${bubbleX}px`;
    bubble.style.top = `${putBelow ? y + catH + 8 : Math.max(10, y - bubbleHeight - 12)}px`;
    bubble.style.right = 'auto';
    bubble.style.bottom = 'auto';
  }

  function scheduleNext(min, max) {
    clearTimeout(appearTimer);
    appearTimer = window.setTimeout(showCat, min + Math.random() * (max - min));
  }

  function showCat() {
    if (collection && !collection.hidden) {
      scheduleNext(3500, 7000);
      return;
    }
    placeCat();
    root.classList.add('cat-is-visible');
    catButton.classList.remove('cat-disappear', 'cat-pop');
    catButton.hidden = false;
    visible = true;
    vanishing = false;
    clearTimeout(vanishTimer);
    vanishTimer = window.setTimeout(vanishCat, 6500 + Math.random() * 4500);
  }

  function showPhrase(index, duration = 3600) {
    line.textContent = phrases[index];
    bubble.hidden = false;
    catButton.setAttribute('aria-expanded', 'true');
    if (!discovered.has(index)) {
      discovered.add(index);
      renderCollection();
    }
    clearTimeout(bubbleTimer);
    bubbleTimer = window.setTimeout(() => {
      if (!vanishing && (!collection || collection.hidden)) hideBubble();
    }, duration);
  }

  function sayRandom() {
    const regularCount = phrases.length - 1;
    let index = Math.floor(Math.random() * regularCount);
    if (regularCount > 1 && index === lastPhrase) index = (index + 1) % regularCount;
    lastPhrase = index;
    showPhrase(index);
    catButton.classList.remove('cat-pop');
    void catButton.offsetWidth;
    catButton.classList.add('cat-pop');
  }

  function hideBubble() {
    bubble.hidden = true;
    catButton.setAttribute('aria-expanded', 'false');
    bubble.classList.remove('bubble-below');
  }

  function vanishCat() {
    if (!visible || vanishing) return;
    vanishing = true;
    clearTimeout(bubbleTimer);
    showPhrase(phrases.length - 1, 1800);
    placeBubbleForVanishing();
    catButton.classList.add('cat-disappear');
    clearTimeout(vanishTimer);
    vanishTimer = window.setTimeout(() => {
      hideBubble();
      catButton.hidden = true;
      catButton.classList.remove('cat-disappear');
      root.classList.remove('cat-is-visible');
      visible = false;
      vanishing = false;
      scheduleNext(5000, 12000);
    }, 1800);
  }

  function placeBubbleForVanishing() {
    const rect = catButton.getBoundingClientRect();
    const width = Math.min(280, window.innerWidth - 24);
    const bubbleX = Math.max(12, Math.min(rect.left + rect.width / 2 - width / 2, window.innerWidth - width - 12));
    const estimatedHeight = 86;
    const putBelow = rect.top < estimatedHeight + 20;
    bubble.classList.toggle('bubble-below', putBelow);
    bubble.style.left = `${bubbleX}px`;
    bubble.style.top = `${putBelow ? rect.bottom + 8 : Math.max(10, rect.top - estimatedHeight - 12)}px`;
  }

  catButton.addEventListener('click', () => {
    if (vanishing) return;
    clearTimeout(vanishTimer);
    meow();
    sayRandom();
    vanishTimer = window.setTimeout(vanishCat, 4200);
  });

  bubbleClose.addEventListener('click', hideBubble);
  collectionButton.addEventListener('click', () => {
    const opening = collection.hidden;
    collection.hidden = !opening;
    collectionButton.setAttribute('aria-expanded', String(opening));
    if (opening) {
      renderCollection();
      hideBubble();
    }
  });
  document.getElementById('pixelCatCollectionClose').addEventListener('click', () => {
    collection.hidden = true;
    collectionButton.setAttribute('aria-expanded', 'false');
    if (!visible) scheduleNext(1200, 3000);
  });
  const codeForm = document.getElementById('pixelCatCodeForm'), codeInput = document.getElementById('pixelCatCodeInput'), codeMsg = document.getElementById('pixelCatCodeMsg');
  codeForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (codeInput.value.replace(/\s/g, '').toUpperCase() === 'PINKPAWS') {
      bonusFound = true;
      try { localStorage.setItem('quest2bonus', '1'); } catch (err) {}
      codeMsg.textContent = '🐾 ' + BONUS_TEXT;
      renderCollection();
    } else { codeMsg.textContent = 'Хм, не подходит… мяу?'; }
    codeInput.value = '';
  });
  window.addEventListener('resize', () => { if (visible) placeCat(); });
  renderCollection();
  scheduleNext(2500, 6500);
})();
/*я люблю тебя матурым минем*/

(() => {
  const overlay = document.getElementById('storyOverlay');
  if (!overlay) return;

  const stage = document.getElementById('storyCatStage');
  const eyebrow = document.getElementById('storyEyebrow');
  const title = document.getElementById('storyTitle');
  const copy = document.getElementById('storyCopy');
  const letter = document.getElementById('storyLetter');
  const next = document.getElementById('storyNext');
  const quiz = document.getElementById('quiz');
  const progress = document.getElementById('progress');
  const lettersSection = document.getElementById('lettersSection');
  const wordSection = document.getElementById('wordSection');
  const successSection = document.getElementById('successSection');
  const catWidget = document.getElementById('pixelCatWidget');

  let scene = 'intro';
  let finaleStep = 0;

  const sprite = document.querySelector('#pixelCatButton .pixel-cat-sprite');
  if (sprite) {
    const bigSprite = sprite.cloneNode(true);
    bigSprite.removeAttribute('role');
    bigSprite.removeAttribute('aria-label');
    stage.appendChild(bigSprite);
  } else {
    stage.textContent = '🐱';
  }

  function openOverlay() {
    overlay.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    if (catWidget) catWidget.classList.add('story-cat-paused');
  }

  function closeOverlay() {
    overlay.classList.remove('is-active');
    overlay.classList.remove('letter-mode');
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
    if (catWidget) catWidget.classList.remove('story-cat-paused');
  }

  function setScene({eyebrowText, titleText, copyText, buttonText, letterHtml = '', letterMode = false}) {
    eyebrow.textContent = eyebrowText;
    title.textContent = titleText;
    copy.textContent = copyText;
    letter.innerHTML = letterHtml;
    letter.hidden = !letterHtml;
    next.textContent = buttonText;
    next.hidden = false;
    overlay.classList.toggle('letter-mode', letterMode);

    const sceneEl = document.getElementById('storyScene');
    sceneEl.style.animation = 'none';
    void sceneEl.offsetWidth;
    sceneEl.style.animation = '';
  }

  setScene({
    eyebrowText: 'МАЛЕНЬКОЕ ПРИКЛЮЧЕНИЕ',
    titleText: 'Ну что, готова?',
    copyText: 'Мяу! Я приготовил для тебя испытание: пять вопросов о нашей истории и одно секретное слово. Уверена, что справишься? Тогда начнём!',
    buttonText: 'Начнём ❤️'
  });
  openOverlay();
  if (window.__quest && (window.__quest.q > 0 || window.__quest.solved)) { scene = window.__quest.solved ? 'done' : 'quiz'; closeOverlay(); }

  next.addEventListener('click', () => {
    if (scene === 'intro') {
      scene = 'quiz';
      closeOverlay();
      return;
    }

    if (scene === 'praise') {
      scene = 'promise';
      setScene({
        eyebrowText: 'ЕЩЁ ОДИН СЕКРЕТ',
        titleText: 'А у меня кое-что есть…',
        copyText: 'Но погоди, мяу. Я ведь появился здесь не просто так. Мне доверили кое-что очень важное. И, кажется, теперь настало время тебе это показать. Только обещай, что дочитаешь до конца.',
        buttonText: 'Показывай ♡'
      });
      return;
    }

    if (scene === 'promise') {
      scene = 'letter';
      const letterHtml = `
        <div class="letter-title">Для тебя, моя хорошая ♡</div>
        <p>Я думаю, что самые дорогие моменты — не обязательно какие-то грандиозные события. Иногда это обычный день, случайная улыбка, разговор ни о чём или возможность просто побыть рядом с человеком, который тебе дорог.</p>
        <p>И я очень рад, что в моей жизни есть ты.</p>
        <p>Мне хотелось сделать для тебя что-то, что не закончится простым сообщением в телефоне. Что-то, в чём ты сможешь немного поиграть, улыбнуться и вспомнить наши моменты.</p>
        <p>Ты прошла все задания, справилась с загадками и добралась до этого письма. Для меня ты уже победила — потому что теперь этот маленький квест стал ещё одним нашим воспоминанием.</p>
        <p>Этот сайт я придумал и собрал специально для тебя: из наших моментов, маленьких секретов и всего, что я хотел сказать.</p>
        <p>Надеюсь, эта история подарила тебе улыбку и станет ещё одним тёплым воспоминанием о нас.</p>
        <p><strong>Я тебя очень люблю.</strong></p>
        <p style="text-align:center;color:#a34d72;font-style:italic;margin-top:22px">Твой тайный организатор ❤️</p>`;
      setScene({
        eyebrowText: 'ДЛЯ ТЕБЯ',
        titleText: 'Письмо для тебя',
        copyText: 'Я собрал здесь маленькую историю про нас.',
        buttonText: 'Закрыть письмо ♡',
        letterHtml,
        letterMode: true
      });
      return;
    }

    if (scene === 'letter') {
      closeOverlay();
      scene = 'done';
    }
  });

  window.openLetter = () => { scene = 'promise'; openOverlay(); next.click(); };

  window.startCatFinale = () => {
    scene = 'praise';
    setScene({
      eyebrowText: 'ТЫ СПРАВИЛАСЬ',
      titleText: 'Какая же ты умница!',
      copyText: 'Ух ты, ты правда помнишь столько деталей про нас! Я знал, что у тебя получится. И знаешь, я особенно рад, что все эти моменты мы прожили вместе.',
      buttonText: 'Что дальше? ❤️'
    });
    openOverlay();
  };

  const style = document.createElement('style');
  style.textContent = '.story-cat-paused .pixel-cat-button,.story-cat-paused .pixel-cat-bubble,.story-cat-paused .pixel-cat-collection-toggle,.story-cat-paused .pixel-cat-collection{visibility:hidden!important;}';
  document.head.appendChild(style);
})();
