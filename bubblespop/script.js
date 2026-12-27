/*
MIT license

Original bubble engine: Copyright (c) 2021 by Gerard Ferrandez (https://codepen.io/ge1doot/pen/WbWQOP)
Enhanced with pointerdown, overlapping audio pool, pop counter, sound toggle, and reset.
*/

window.addEventListener('load', function () {
	var screen = document.getElementById('screen');
	var src = document.getElementById('images').getElementsByTagName('img');
	var counterEl = document.querySelector('#pop-counter strong');
	var soundToggleBtn = document.getElementById('sound-toggle');
	var resetBtn = document.getElementById('reset-btn');
	var soundIds = ['sound1', 'sound2', 'sound3', 'sound4', 'sound5', 'sound6', 'sound7'];

	var soundEnabled = true;
	var popCount = 0;
	var MAX_DEPTH = 6;

	function playRandomPop() {
		if (!soundEnabled) return;
		var id = soundIds[Math.floor(Math.random() * soundIds.length)];
		var baseAudio = document.getElementById(id);
		if (!baseAudio) return;
		// Clone node so rapid-fire pops overlap cleanly without cutting each other off
		var audio = baseAudio.cloneNode(true);
		audio.volume = 0.85;
		var playPromise = audio.play();
		if (playPromise && typeof playPromise.catch === 'function') {
			playPromise.catch(function () {});
		}
	}

	function incrementCounter() {
		popCount += 1;
		if (counterEl) {
			counterEl.textContent = String(popCount);
		}
	}

	function createBubble(el, x, y, depth) {
		var frame = document.createElement('div');
		frame.className = 'frame';
		frame.style.left = (50 * x) + '%';
		frame.style.top = (50 * y) + '%';

		var img = document.createElement('img');
		img.className = 'img';
		img.alt = '';
		img.draggable = false;
		img.src = src[Math.floor(Math.random() * src.length)].src;

		img.addEventListener('pointerdown', function (e) {
			e.preventDefault();
			playRandomPop();
			incrementCounter();

			var parent = this.parentNode;
			if (!parent) return;
			parent.removeChild(this);

			if (depth < MAX_DEPTH) {
				splitIntoFour(parent, depth + 1);
			}
		});

		frame.appendChild(img);
		el.appendChild(frame);
	}

	function splitIntoFour(el, depth) {
		createBubble(el, 0, 0, depth);
		createBubble(el, 1, 0, depth);
		createBubble(el, 0, 1, depth);
		createBubble(el, 1, 1, depth);
	}

	function resetSheet() {
		screen.innerHTML = '';
		splitIntoFour(screen, 1);
	}

	function toggleSound() {
		soundEnabled = !soundEnabled;
		if (soundToggleBtn) {
			soundToggleBtn.textContent = soundEnabled ? 'sound: on' : 'sound: off';
			soundToggleBtn.setAttribute('aria-pressed', String(soundEnabled));
			soundToggleBtn.classList.toggle('is-muted', !soundEnabled);
		}
	}

	if (soundToggleBtn) {
		soundToggleBtn.addEventListener('click', toggleSound);
	}

	if (resetBtn) {
		resetBtn.addEventListener('click', resetSheet);
	}

	window.addEventListener('keydown', function (e) {
		if (e.key === 'r' || e.key === 'R') {
			resetSheet();
		} else if (e.key === 'm' || e.key === 'M') {
			toggleSound();
		}
	});

	window.ondragstart = function () { return false; };

	resetSheet();
}, false);
