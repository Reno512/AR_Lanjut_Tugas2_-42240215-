// Assets/scripts/p5_iotTelemetry.js
// MODUL PRAKTIKUM P5 - SIMULATOR TELEMETRI IOT LOKAL (AMAN -> SIAGA -> DARURAT)
// Pasang pada Entity "Camera" di samping ar_tugas2_playcanvas.js.

var P5IotTelemetry = pc.createScript('p5IotTelemetry');

P5IotTelemetry.prototype.initialize = function () {
    this._buildButton();

    var self = this;
    this.on('destroy', function () {
        if (self._btnIot) self._btnIot.remove();
    });
};

P5IotTelemetry.prototype._buildButton = function () {
    var bar = document.getElementById('ar-t2-btn-bar');
    if (!bar) return;

    var old = document.getElementById('p5-btn-iot');
    if (old) old.remove();

    var btn = document.createElement('button');
    btn.id = 'p5-btn-iot';
    btn.type = 'button';
    btn.textContent = 'P5: Ubah Suhu IoT';
    btn.style.cssText =
        'padding:7px 10px;border:0;border-radius:999px;color:#fff;font-weight:700;' +
        'font-size:11px;cursor:pointer;background:#d97706;';

    var self = this;
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        self.cycleIoTStatus();
    });

    bar.appendChild(btn);
    this._btnIot = btn;
};

P5IotTelemetry.prototype.cycleIoTStatus = function () {
    var st = this.app._arT2State;
    if (!st) return;

    if (st.statusAlarm === 'AMAN') {
        st.statusAlarm = 'SIAGA';
        st.simTemp = 33.8;
        st.simHum = 67;
        st.statusPesan = 'Suhu meningkat (30-37 C) - Periksa ventilasi';
    } else if (st.statusAlarm === 'SIAGA') {
        st.statusAlarm = 'DARURAT';
        st.simTemp = 41.2;
        st.simHum = 74;
        st.statusPesan = 'ALARM SUHU TINGGI (>37 C) - Tindakan segera';
    } else {
        st.statusAlarm = 'AMAN';
        st.simTemp = 26.5;
        st.simHum = 58;
        st.statusPesan = 'Suhu normal (<30 C) - Kondisi aman';
    }

    if (st.applyStatusColor) st.applyStatusColor();
    if (st.refreshHud) st.refreshHud();
};
