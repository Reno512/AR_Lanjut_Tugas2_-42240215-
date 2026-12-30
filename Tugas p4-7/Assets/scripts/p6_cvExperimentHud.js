// Assets/scripts/p6_cvExperimentHud.js
// MODUL PRAKTIKUM P6 - UJI CAHAYA DINAMIS (TERANG 1.30 <-> REDUP 0.35) & FPS DIAGNOSTIK
// Pasang pada Entity "Camera" di samping ar_tugas2_playcanvas.js.

var P6CvExperimentHud = pc.createScript('p6CvExperimentHud');

P6CvExperimentHud.attributes.add('directionalLight', {
    type: 'entity',
    title: 'Directional Light'
});

P6CvExperimentHud.prototype.initialize = function () {
    this._deltaAvg = 0.016;
    this._hudTimer = 0;
    this._light = this.directionalLight || this.app.root.findByName('Directional Light') || this.app.root.findByName('Light');

    if (this._light && this._light.light) {
        this._light.light.intensity = 1.30;
    }

    this._buildButton();

    var self = this;
    this.on('destroy', function () {
        if (self._btnLight) self._btnLight.remove();
    });
};

P6CvExperimentHud.prototype._buildButton = function () {
    var bar = document.getElementById('ar-t2-btn-bar');
    if (!bar) return;

    var old = document.getElementById('p6-btn-light');
    if (old) old.remove();

    var btn = document.createElement('button');
    btn.id = 'p6-btn-light';
    btn.type = 'button';
    btn.textContent = 'Uji Cahaya Redup';
    btn.style.cssText =
        'padding:7px 10px;border:0;border-radius:999px;color:#fff;font-weight:700;' +
        'font-size:11px;cursor:pointer;background:#7c3aed;';

    var self = this;
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        self.toggleLight();
    });

    bar.appendChild(btn);
    this._btnLight = btn;
};

P6CvExperimentHud.prototype.toggleLight = function () {
    var st = this.app._arT2State;
    if (!st) return;

    st.dimLight = !st.dimLight;
    if (this._light && this._light.light) {
        this._light.light.intensity = st.dimLight ? 0.35 : 1.30;
    }
    st.fpsMin = 60;
    st.statusPesan = st.dimLight
        ? 'Mode Cahaya REDUP (Intensity 0.35) - FPS Min direset'
        : 'Mode Cahaya TERANG (Intensity 1.30) - FPS Min direset';

    if (this._btnLight) {
        this._btnLight.textContent = st.dimLight ? 'Uji Cahaya Terang' : 'Uji Cahaya Redup';
    }
    if (st.refreshHud) st.refreshHud();
};

P6CvExperimentHud.prototype.update = function (dt) {
    var st = this.app._arT2State;
    if (!st) return;

    this._deltaAvg += (dt - this._deltaAvg) * 0.1;
    var fpsNow = this._deltaAvg > 0.0001 ? Math.min(60, 1 / this._deltaAvg) : 60;
    st.fpsNow = fpsNow;
    if (fpsNow > 1 && fpsNow < st.fpsMin) {
        st.fpsMin = fpsNow;
    }

    this._hudTimer += dt;
    if (this._hudTimer >= 0.2) {
        this._hudTimer = 0;
        if (st.refreshHud) st.refreshHud();
    }
};
