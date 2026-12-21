const byId = id => document.getElementById(id);
const stage = byId('stage');
const sound = byId('sound');
const actors = [byId('lion'), byId('elephant')];
const places = [byId('moon'), byId('flower')];
let audio;

function melody(notes) {
  if (sound.ariaPressed !== 'true' || !window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  notes.forEach((frequency, index) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const start = audio.currentTime + index * 0.18;
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.09, start + 0.025);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.6);
  });
}

sound.onclick = () => {
  const muted = sound.ariaPressed === 'true';
  sound.ariaPressed = String(!muted);
  if (muted) {
    audio?.close();
    audio = null;
  } else melody([392, 523]);
};

function show(scene, line, cue) {
  stage.dataset.scene = scene;
  byId('line').textContent = line;
  byId('cue').textContent = cue;
  byId('magic').replaceChildren();
  actors.forEach(actor => {
    actor.disabled = scene !== 'start';
    actor.classList.remove('perform');
  });
  places.forEach(place => place.disabled = scene !== 'choose');
}

function sprinkle(symbol, points) {
  points.forEach(([x, y], i) => {
    const piece = document.createElement('span');
    piece.textContent = symbol;
    piece.style.left = x + '%';
    piece.style.top = y + '%';
    piece.style.animationDelay = -i * 0.3 + 's';
    byId('magic').append(piece);
  });
}

function start() {
  show('start', 'Зірочка впала у траву й заснула. Хто її розбудить?',
    'Дорослому — прошепочіть першу репліку й удайте, що спите. Нехай дитина торкнеться Левеняти або Слоненяти.');
}

function wake(actor) {
  const lion = actor === actors[0];
  show('choose', lion
    ? '«Р-р-р!» Левеня заспівало, і зірочка затанцювала!'
    : '«Пш-ш-ш!» Слоненя влаштувало дощик, і зірочка прокинулась!',
    (lion ? 'Помуркочіть разом і похитайтеся в такт.' : 'Покажіть рукою хобот, а пальчиками — крапельки.') +
    ' Запитайте дитину, куди полетить зірочка. Торкніться місяця або квітки.');
  actor.classList.add('perform');
  if (lion) {
    sprinkle('♪', [[33,28],[38,39],[25,23]]);
    melody([196, 247, 294, 392]);
  } else {
    sprinkle('💧', [[57,39],[61,30],[54,48]]);
    melody([784, 659, 523, 392]);
  }
}

function finish(sky) {
  show(sky ? 'sky' : 'garden', sky
    ? 'Зірочка обійняла місяць. Тепер йому затишно!'
    : 'Зірочка стала серденьком квітки. На галявині засяяли світлячки!',
    sky ? 'Обійміться й тихенько наспівайте місяцю колискову.'
        : 'Складіть долоньки бутоном. Разом розкрийте пелюстки й поворушіть пальчиками, наче світлячки.');
  actors.forEach(actor => actor.classList.add('perform'));
  sprinkle('✦', [14,23,32,39,58,66,74,83].map((x,i) =>
    [x, (sky ? 17 : 72) + (i % 3) * 6]));
  melody(sky ? [523, 392, 330, 262] : [330, 392, 523, 659, 784]);
}

actors.forEach(actor => actor.onclick = () => wake(actor));
places.forEach(place => place.onclick = () => finish(place === places[0]));
byId('again').onclick = () => {
  start();
  actors[0].focus({preventScroll:true});
};
start();
