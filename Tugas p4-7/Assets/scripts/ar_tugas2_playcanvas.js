// Assets/scripts/ar_tugas2_playcanvas.js
// MODUL PRAKTIKUM P4 - P7 (JALUR A: PLAYCANVAS WEBAR)
// Pengendali Utama: WebRTC/WebXR Camera Fallback, Cloud JSON Sync + Offline Cache,
// Reset Posisi Kubus 1.2 m, serta Format 4 Baris HUD Standar Unity 3D.
// Pasang pada Entity "Camera" di PlayCanvas Hierarchy.

var ArTugas2Playcanvas = pc.createScript('arTugas2Playcanvas');

ArTugas2Playcanvas.attributes.add('namaMahasiswa', {
    type: 'string',
    default: '[ISI NAMA LENGKAP]',
    title: 'Nama Mahasiswa'
});

ArTugas2Playcanvas.attributes.add('nimMahasiswa', {
    type: 'string',
    default: '[ISI NIM]',
    title: 'NIM Mahasiswa'
});

ArTugas2Playcanvas.attributes.add('cloudEndpointUrl', {
    type: 'string',
    default: 'https://raw.githubusercontent.com/<username>/<repo>/main/cloud_status.json',
    title: 'Cloud JSON Endpoint'
});

ArTugas2Playcanvas.prototype.initialize = function () {
    // Pastikan background kamera transparan agar video WebRTC / WebXR terlihat
    if (this.entity && this.entity.camera) {
        this.entity.camera.clearColor = new pc.Color(0, 0, 0, 0);
    }

    this._cube = this.app.root.findByName('VirtualCube') || this.app.root.findByName('Box');
    if (this._cube) {
        this._cube.setLocalScale(0.25, 0.25, 0.25);
        this._ensureUniqueMaterial(this._cube);
    }

    // State bersama agar P5, P6, dan P7 sinkron pada 4 baris HUD yang sama
    var state = {
        nama: this.namaMahasiswa,
        nim: this.nimMahasiswa,
        fpsNow: 60,
        fpsMin: 60,
        dimLight: false,
        statusAlarm: 'AMAN',
        simTemp: 26.5,
        simHum: 58,
        offlineFallback: false,
        syncCount: 0,
        lastLatencyMs: 0,
        scaleLocked: true,
        curScale: 0.25,
        statusPesan: 'Unit normal - siap pantau Cloud/IoT',
        cube: this._cube,
        applyStatusColor: this._applyStatusColor.bind(this),
        refreshHud: this._refreshHud.bind(this)
    };
    this.app._arT2State = state;

    this._buildUiRoot();
    this._startCameraFallback();
    this._applyStatusColor();
    this._refreshHud();
    this.syncCloud();

    var self = this;
    this.on('destroy', function () {
        var root = document.getElementById('ar-t2-ui-root');
        if (root) root.remove();
        var vid = document.getElementById('ar-t2-cam-video');
        if (vid) {
            if (vid.srcObject && vid.srcObject.getTracks) {
                var tracks = vid.srcObject.getTracks();
                for (var i = 0; i < tracks.length; i++) tracks[i].stop();
            }
            vid.remove();
        }
    });
};

ArTugas2Playcanvas.prototype._ensureUniqueMaterial = function (cube) {
    var comp = cube.render || cube.model;
    if (comp && comp.meshInstances && comp.meshInstances.length > 0) {
        this._cubeMat = comp.meshInstances[0].material.clone();
        comp.meshInstances[0].material = this._cubeMat;
    }
};

ArTugas2Playcanvas.prototype._buildUiRoot = function () {
    var prev = document.getElementById('ar-t2-ui-root');
    if (prev) prev.remove();

    var root = document.createElement('div');
    root.id = 'ar-t2-ui-root';

    var hud = document.createElement('div');
    hud.id = 'ar-t2-hud';
    hud.style.cssText =
        'position:fixed;top:8px;left:8px;right:8px;max-width:440px;z-index:9999;pointer-events:auto;' +
        'background:rgba(15,23,42,0.88);color:#f8fafc;padding:9px 11px;border-radius:10px;' +
        'border:1px solid rgba(56,189,248,0.55);font-family:system-ui,sans-serif;font-size:11.5px;line-height:1.4;';

    var hudLines = document.createElement('div');
    hudLines.id = 'ar-t2-hud-lines';
    hudLines.style.whiteSpace = 'pre-line';
    hud.appendChild(hudLines);

    var bar = document.createElement('div');
    bar.id = 'ar-t2-btn-bar';
    bar.style.cssText =
        'position:fixed;bottom:10px;left:8px;right:8px;margin:0 auto;max-width:640px;z-index:9999;' +
        'display:flex;flex-wrap:wrap;gap:6px;justify-content:center;pointer-events:auto;';

    var self = this;
    var mkBtn = function (id, text, bg, onClick) {
        var b = document.createElement('button');
        b.id = id;
        b.type = 'button';
        b.textContent = text;
        b.style.cssText =
            'padding:7px 10px;border:0;border-radius:999px;color:#fff;font-weight:700;' +
            'font-size:11px;cursor:pointer;background:' + bg + ';';
        b.addEventListener('click', function (e) {
            e.stopPropagation();
            onClick();
        });
        return b;
    };

    bar.appendChild(mkBtn('p4-btn-sync', 'Sync Cloud', '#2563eb', function () {
        self.syncCloud();
    }));

    bar.appendChild(mkBtn('p7-btn-reset', 'Reset Posisi Kubus', '#475569', function () {
        self.resetCubeFront();
    }));

    root.appendChild(hud);
    root.appendChild(bar);
    document.body.appendChild(root);

    this._hudLines = hudLines;
};

ArTugas2Playcanvas.prototype._startCameraFallback = function () {
    if (document.getElementById('ar-t2-cam-video')) return;

    var video = document.createElement('video');
    video.id = 'ar-t2-cam-video';
    video.setAttribute('autoplay', '');
    video.setAttribute('playsinline', '');
    video.muted = true;
    video.style.cssText =
        'position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1;pointer-events:none;';
    document.body.prepend(video);

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        var self = this;
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
            .then(function (stream) {
                video.srcObject = stream;
            })
            .catch(function () {
                self.app._arT2State.statusPesan = 'Kamera WebRTC tidak tersedia (Mode Viewport)';
                self._refreshHud();
            });
    }
};

ArTugas2Playcanvas.prototype.syncCloud = function () {
    var st = this.app._arT2State;
    var url = this.cloudEndpointUrl;
    var self = this;

    if (!url || url.indexOf('<username>') !== -1) {
        this._applyOfflineFallback('Offline Cache aktif - URL Cloud belum diisi', 0);
        return;
    }

    st.statusPesan = 'Menyinkronkan Cloud JSON...';
    this._refreshHud();

    var sep = url.indexOf('?') !== -1 ? '&' : '?';
    var fetchUrl = url + sep + 't=' + Date.now();
    var startMs = performance.now();

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 5000) : null;

    fetch(fetchUrl, {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
    })
        .then(function (res) {
            if (timeoutId) clearTimeout(timeoutId);
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
        })
        .then(function (data) {
            var ms = Math.round(performance.now() - startMs);
            if (data && data.status_alarm) {
                st.offlineFallback = false;
                st.syncCount += 1;
                st.lastLatencyMs = ms;
                st.statusAlarm = String(data.status_alarm).toUpperCase();
                if (data.pesan) st.statusPesan = data.pesan;
                if (typeof data.suhu === 'number' && data.suhu > 0) st.simTemp = data.suhu;
                if (typeof data.kelembapan === 'number' && data.kelembapan > 0) st.simHum = data.kelembapan;
                try {
                    localStorage.setItem('ar_t2_cloud_cache', JSON.stringify(data));
                } catch (e) {}
                self._applyStatusColor();
                self._refreshHud();
            } else {
                self._applyOfflineFallback('Offline Cache aktif - payload JSON kosong', ms);
            }
        })
        .catch(function () {
            if (timeoutId) clearTimeout(timeoutId);
            var ms = Math.round(performance.now() - startMs);
            self._applyOfflineFallback('Offline Cache aktif - koneksi/akses ditolak', ms);
        });
};

ArTugas2Playcanvas.prototype._applyOfflineFallback = function (msg, ms) {
    var st = this.app._arT2State;
    st.offlineFallback = true;
    st.lastLatencyMs = ms || 0;
    try {
        var cachedRaw = localStorage.getItem('ar_t2_cloud_cache');
        if (cachedRaw) {
            var cached = JSON.parse(cachedRaw);
            if (cached.status_alarm) st.statusAlarm = String(cached.status_alarm).toUpperCase();
            if (typeof cached.suhu === 'number') st.simTemp = cached.suhu;
            if (typeof cached.kelembapan === 'number') st.simHum = cached.kelembapan;
            this._applyStatusColor();
        }
    } catch (e) {}
    st.statusPesan = msg;
    this._refreshHud();
};

ArTugas2Playcanvas.prototype.resetCubeFront = function () {
    if (!this._cube || !this.entity) return;
    var camPos = this.entity.getPosition();
    var forward = this.entity.forward;
    var targetPos = new pc.Vec3(
        camPos.x + forward.x * 1.2,
        camPos.y + forward.y * 1.2,
        camPos.z + forward.z * 1.2
    );
    this._cube.enabled = true;
    this._cube.setPosition(targetPos);
    this._cube.setEulerAngles(0, this.entity.getEulerAngles().y + 25, 0);
    this.app._arT2State.statusPesan = 'Posisi kubus direset 1.2 m di depan kamera';
    this._refreshHud();
};

ArTugas2Playcanvas.prototype._applyStatusColor = function () {
    if (!this._cubeMat) return;
    var alarm = this.app._arT2State.statusAlarm;
    var c = new pc.Color(0.13, 0.77, 0.37); // AMAN: Hijau
    if (alarm === 'DARURAT') {
        c = new pc.Color(0.86, 0.15, 0.15); // DARURAT: Merah
    } else if (alarm === 'SIAGA') {
        c = new pc.Color(0.92, 0.58, 0.05); // SIAGA: Oranye
    }
    this._cubeMat.diffuse = c;
    this._cubeMat.update();
};

ArTugas2Playcanvas.prototype._refreshHud = function () {
    if (!this._hudLines) return;
    var st = this.app._arT2State;

    // Sinkronkan status skala dari p7_uxFallbackController jika ada
    var p7 = this.entity && this.entity.script ? this.entity.script.p7UxFallbackController : null;
    if (p7) {
        st.scaleLocked = p7._scaleLocked;
        st.curScale = p7._curScale;
    }

    var p = this._cube ? this._cube.getPosition() : new pc.Vec3(0, 0, 0);
    var cloudState = st.offlineFallback
        ? 'OFFLINE CACHE'
        : 'SYNC #' + st.syncCount + ' (' + st.lastLatencyMs + ' ms)';
    var cahayaTag = st.dimLight ? 'REDUP' : 'TERANG';
    var skalaTag = st.scaleLocked
        ? 'TERKUNCI 1:1'
        : 'BEBAS (' + st.curScale.toFixed(2) + 'm)';

    this._hudLines.textContent =
        'TUGAS 2 AR (P4-P7) | ' + st.nama + ' (' + st.nim + ')\n' +
        'FPS: ' + Math.round(st.fpsNow) + ' (Min ' + Math.round(st.fpsMin) + ') | Cahaya: ' + cahayaTag +
        ' | Pos: (' + p.x.toFixed(2) + ',' + p.y.toFixed(2) + ',' + p.z.toFixed(2) + ')m\n' +
        'IoT: ' + st.statusAlarm + ' (' + st.simTemp.toFixed(1) + 'C, ' + Math.round(st.simHum) + '%) | ' +
        cloudState + ' | Skala: ' + skalaTag + '\n' +
        'Info: ' + st.statusPesan;
};
