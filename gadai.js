console.log("simulasi ini by dicaprio");

const pilihantenor = document.querySelectorAll(
  "#simulasiGadai .halamanInteraksi #formPinjaman .jumlahTenor, #simulasiGadai .halamanInteraksi #formPinjaman #jumlahTenor",
);

const tipePinjamanForm = document.querySelector(
  "#simulasiGadai .halamanInteraksi #formPinjaman #tipePinjaman",
);

const optionTipePinjaman = tipePinjamanForm.querySelector("option");

tipePinjamanForm.addEventListener("focus", function () {
  tipePinjamanForm.classList.add("active");
});

tipePinjamanForm.addEventListener("blur", function () {
  tipePinjamanForm.classList.remove("active");
});

tipePinjamanForm.addEventListener("change", function () {
  if (
    tipePinjamanForm.value === "fleksibel" ||
    tipePinjamanForm.value === "krasida"
  ) {
    pilihantenor[0].style.display = "block";
    pilihantenor[1].style.display = "block";
    if (tipePinjamanForm.value === "krasida") {
      pilihantenor[1].innerHTML = `<option value="6">6 Bulan</option>
            <option value="12">12 Bulan</option>
            <option value="18">18 Bulan</option>
            <option value="24">24 Bulan</option>
            <option value="36">36 Bulan</option>`;
    } else {
      pilihantenor[1].innerHTML = `<option value="30">30 Hari</option>
            <option value="180">180 Hari</option>`;
    }
  } else {
    pilihantenor[0].style.display = "none";
    pilihantenor[1].style.display = "none";
  }
});

const buttonHitung = document.querySelector(
  "#simulasiGadai .halamanInteraksi #formPinjaman .choiseButton .submit",
);

const simulasiGadai = document.querySelector("#simulasiGadai");

const areaScrollBar = document.querySelector(".areaScrollBar");

const loadingAnimation = document.querySelector(".loading");

const formPinjaman = document.querySelector("#formPinjaman");

// buttonHitung.addEventListener("click", function (e) {
//   e.preventDefault();

// });

const { OverlayScrollbars } = OverlayScrollbarsGlobal;
const scrollbar = OverlayScrollbars(areaScrollBar, {
  // general: {
  //   paddingAbsolute: true,
  // },

  scrollbars: {
    theme: "os-theme-dark",
    visibility: "auto",
    autoHide: "move",
    autoHideDelay: 1000,
  },
});

const tanggalPinjamForm = document.querySelector("#tanggalPinjam");
const jumlahPengajuanForm = document.querySelector("#jumlahPengajuan");
const jumlahTenorForm = document.querySelector("#jumlahTenor");
const metodePencairanForm = document.querySelector("#metodePencairan");

dayjs.extend(dayjs_plugin_customParseFormat);

// logika Sistem

const inputBulan = (bulan) => {
  switch (bulan) {
    case 0:
      bulan = "Januari";
      break;
    case 1:
      bulan = "Februari";
      break;
    case 2:
      bulan = "Maret";
      break;
    case 3:
      bulan = "April";
      break;
    case 4:
      bulan = "Mei";
      break;
    case 5:
      bulan = "Juni";
      break;
    case 6:
      bulan = "Juli";
      break;
    case 7:
      bulan = "Agustus";
      break;
    case 8:
      bulan = "September";
      break;
    case 9:
      bulan = "Oktober";
      break;
    case 10:
      bulan = "November";
      break;
    case 11:
      bulan = "Desember";
      break;
  }

  return bulan;
};

const cekInputTipePinjaman = () => {
  let valid = true;
  let pinjaman = parseInt(jumlahPengajuanForm.value.replace(/[.]/g, ""));
  const jumlahPengajuan = document.querySelector(
    "#formPinjaman .jumlahPengajuan",
  );
  if (pinjaman < 50000) {
    valid = false;

    setTimeout(() => {
      jumlahPengajuan.textContent = "Jumlah Pengajuan";
      jumlahPengajuan.style.color = "black";
    }, 4000);

    jumlahPengajuan.textContent = "*Minimal pengajuan di Rp 50.000";
    jumlahPengajuan.style.color = "red";

    return valid;
  }

  if (tipePinjamanForm.value !== "krasida") {
    valid = true;
  } else {
    if (parseInt(jumlahPengajuanForm.value.replace(/[.]/g, "")) < 1000000) {
      valid = false;

      setTimeout(() => {
        jumlahPengajuan.textContent = "Jumlah Pengajuan";
        jumlahPengajuan.style.color = "black";
      }, 4000);

      jumlahPengajuan.textContent =
        "*Cuma diatas Rp 1.000.000 yang bisa ikut tenor krasida";
      jumlahPengajuan.style.color = "red";
    }
  }

  return valid;
};

const inputTipePinjaman = (
  pinjaman,
  jumlahTenor,
  tipeTenor,
  jumlahBunga,
  jenisBunga,
) => {
  switch (tipePinjamanForm.value) {
    case "reguler":
      jumlahTenor = 120;
      tipeTenor = "hari";

      jenisBunga = "per 15";
      if (pinjaman > 20000000) {
        jumlahBunga = 1.1;
      } else {
        jumlahBunga = 1.2;
      }

      break;
    case "fleksibel":
      jumlahTenor = parseInt(jumlahTenorForm.value);
      tipeTenor = "hari";
      jumlahBunga = 0.07;
      jenisBunga = "per 1";
      break;
    case "krasida":
      jumlahTenor = parseInt(jumlahTenorForm.value);
      tipeTenor = "bulan";
      jenisBunga = "per 1";

      if (jumlahTenor <= 12) {
        jumlahBunga = 1.25;
      } else if (jumlahTenor <= 24) {
        jumlahBunga = 1.3;
      } else {
        jumlahBunga = 1.4;
      }

      break;
  }

  return [jumlahTenor, tipeTenor, jumlahBunga, jenisBunga];
};

const masukanAdmin = (pinjaman) => {
  biayaAdmin = 0;
  let adm, tunai, asu;

  tunai = cekStatusPencairan(tunai, pinjaman);

  if (
    tipePinjamanForm.value === "fleksibel" ||
    tipePinjamanForm.value === "reguler"
  ) {
    [adm, asu] = cekAdminKCA(adm, asu, pinjaman);
  } else if (tipePinjamanForm.value === "krasida") {
    [adm, asu] = cekAdminKrasida(adm, asu, pinjaman);
  }

  biayaAdmin = adm + tunai + asu;

  return biayaAdmin;
};

const cekStatusPencairan = (tunai, pinjaman) => {
  if (metodePencairanForm.value === "tunai") {
    if (pinjaman >= 50000 && pinjaman <= 500000) {
      tunai = 1000;
    } else if (pinjaman >= 501000 && pinjaman <= 1000000) {
      tunai = 1000;
    } else if (pinjaman >= 1001000 && pinjaman <= 2500000) {
      tunai = 3000;
    } else if (pinjaman >= 2501000 && pinjaman <= 5000000) {
      tunai = 3000;
    } else if (pinjaman >= 5001000 && pinjaman <= 10000000) {
      tunai = 3000;
    } else if (pinjaman >= 10001000 && pinjaman <= 15000000) {
      tunai = 5000;
    } else if (pinjaman >= 15001000 && pinjaman <= 20000000) {
      tunai = 5000;
    } else if (pinjaman >= 20001000) {
      tunai = 5500;
    }
  } else {
    tunai = 0;
  }

  return tunai;
};

const cekAdminKCA = (adm, asu, pinjaman) => {
  if (pinjaman >= 50000 && pinjaman <= 500000) {
    adm = 2000;
    asu = 500;
  } else if (pinjaman >= 501000 && pinjaman <= 1000000) {
    adm = 10000;
    asu = 1000;
  } else if (pinjaman >= 1001000 && pinjaman <= 2500000) {
    adm = 20000;
    asu = 1000;
  } else if (pinjaman >= 2501000 && pinjaman <= 5000000) {
    adm = 35000;
    asu = 1000;
  } else if (pinjaman >= 5001000 && pinjaman <= 10000000) {
    adm = 50000;
    asu = 1500;
  } else if (pinjaman >= 10001000 && pinjaman <= 15000000) {
    adm = 75000;
    asu = 1500;
  } else if (pinjaman >= 15001000 && pinjaman <= 20000000) {
    adm = 100000;
    asu = 1500;
  } else if (pinjaman >= 20001000) {
    adm = 125000;
    asu = 2500;
  }

  return [adm, asu];
};

const cekAdminKrasida = (adm, asu, pinjaman) => {
  if (pinjaman >= 50000 && pinjaman <= 500000) {
    adm = 10000;
    asu = 500;
  } else if (pinjaman >= 501000 && pinjaman <= 1000000) {
    adm = 10000;
    asu = 1000;
  } else if (pinjaman >= 1001000 && pinjaman <= 2500000) {
    adm = 10000;
    asu = 1000;
  } else if (pinjaman >= 2501000 && pinjaman <= 5000000) {
    adm = 25000;
    asu = 1000;
  } else if (pinjaman >= 5001000 && pinjaman <= 10000000) {
    adm = 50000;
    asu = 1500;
  } else if (pinjaman >= 10001000 && pinjaman <= 15000000) {
    adm = 100000;
    asu = 1500;
  } else if (pinjaman >= 15001000 && pinjaman <= 20000000) {
    adm = 150000;
    asu = 1500;
  } else if (pinjaman >= 20001000) {
    adm = 200000;
    asu = 2500;
  }

  return [adm, asu];
};

const hitungTotalCicilan = (
  pinjaman,
  mulaiGadai,
  jumlahTenor,
  tipeTenor,
  jumlahBunga,
  jenisBunga,
  biayaAdmin,
  besaranBunga1Periode,
  besaranBunga,
  totalDapat,
  totalCicilan,
  cicilanBulanan,
  tempo,
) => {
  besaranBunga1Periode = pinjaman * (jumlahBunga / 100);

  if (tipeTenor === "hari" && jenisBunga === "per 15") {
    besaranBunga = besaranBunga1Periode * (jumlahTenor / 15);
    totalDapat = pinjaman - biayaAdmin;
    totalCicilan = pinjaman + besaranBunga;
    cicilanBulanan = totalCicilan / (jumlahTenor / 30);
    tempo = mulaiGadai.add(jumlahTenor, "day").format("DD-MM-YYYY");
  } else if (tipeTenor === "hari" && jenisBunga === "per 1") {
    besaranBunga = besaranBunga1Periode * jumlahTenor;
    totalDapat = pinjaman - biayaAdmin;
    totalCicilan = pinjaman + besaranBunga;
    cicilanBulanan = totalCicilan / (jumlahTenor / 30);
    tempo = mulaiGadai.add(jumlahTenor, "day").format("DD-MM-YYYY");
  } else if (tipeTenor === "bulan" && jenisBunga === "per 1") {
    besaranBunga = besaranBunga1Periode * jumlahTenor;
    totalDapat = pinjaman - biayaAdmin;
    totalCicilan = pinjaman + besaranBunga;
    cicilanBulanan = totalCicilan / jumlahTenor;
    tempo = mulaiGadai.add(jumlahTenor, "month").format("DD-MM-YYYY");
  }
  return [
    parseInt(besaranBunga1Periode),
    parseInt(besaranBunga),
    parseInt(totalDapat),
    parseInt(totalCicilan),
    parseInt(cicilanBulanan),
    tempo,
  ];
};

jumlahPengajuanForm.addEventListener("input", function () {
  jumlahPengajuanForm.value = jumlahPengajuanForm.value.replace(/[^0-9]/g, "");

  if (jumlahPengajuanForm.value.trim() === "") {
    formPinjaman.querySelector(".jumlahPengajuan").textContent =
      "Jumlah Pengajuan";
  } else {
    formPinjaman.querySelector(".jumlahPengajuan").textContent =
      jumlahPengajuanForm.value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  // jumlahPengajuanForm.value = jumlahPengajuanForm.value.replace(
  //   /\B(?=(\d{3})+(?!\d))/g,
  //   ".",
  // );
});

const closeIcon = document.querySelector("#simulasiGadai .closeIcon");
const backIcon = document.querySelector("#simulasiGadai .back");

formPinjaman.addEventListener("submit", function (e) {
  e.preventDefault();

  jumlahPengajuanForm.value = jumlahPengajuanForm.value.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ".",
  );

  let valid = cekInputTipePinjaman();

  if (valid === true) {
    formPinjaman.style.display = "none";
    simulasiGadai.classList.add("active");

    setTimeout(() => {
      loadingAnimation.style.display = "flex";
      areaScrollBar.style.display = "none";
      setTimeout(() => {
        loadingAnimation.style.display = "none";
        areaScrollBar.style.display = "flex";
        backIcon.style.display = "block";
      }, 100);
    }, 180);

    const [tahun, bulan, tanggal] = tanggalPinjamForm.value.split("-");

    let mulaiGadai = dayjs(`${tanggal}-${bulan}-${tahun}`, "DD-MM-YYYY", true);

    let tanggalMulai = mulaiGadai.date();
    let bulanMulai = inputBulan(mulaiGadai.month());
    let tahunMulai = mulaiGadai.year();

    const tanggalPinjaman = areaScrollBar.querySelector(
      ".tanggalPinjaman span",
    );
    const jumlahPengajuan = areaScrollBar.querySelector(
      ".jumlahPengajuan span",
    );

    const pilihanProgram = areaScrollBar.querySelector(".pilihanProgram span");
    const metodePencairan = areaScrollBar.querySelector(
      ".metodePencairan span",
    );
    const tenor = areaScrollBar.querySelector(".tenor span");
    const admin = areaScrollBar.querySelector(".admin span");
    const bunga = areaScrollBar.querySelector(".bunga span");
    const besarBunga = areaScrollBar.querySelector(".besaranBunga span");
    const sifatBunga = areaScrollBar.querySelector(".sifatBunga span");

    let pinjaman = parseInt(jumlahPengajuanForm.value.replace(/[.]/g, ""));

    let jumlahTenor, tipeTenor, jumlahBunga, jenisBunga;

    [jumlahTenor, tipeTenor, jumlahBunga, jenisBunga] = inputTipePinjaman(
      pinjaman,
      jumlahTenor,
      tipeTenor,
      jumlahBunga,
      jenisBunga,
    );

    let biayaAdmin = masukanAdmin(pinjaman);

    tanggalPinjaman.textContent = `${tanggalMulai} ${bulanMulai} ${tahunMulai}`;
    pilihanProgram.textContent = `${tipePinjamanForm.value}`;
    jumlahPengajuan.textContent = `Rp ${jumlahPengajuanForm.value}`;
    metodePencairan.textContent = `${metodePencairanForm.value}`;
    admin.textContent = `Rp ${String(biayaAdmin).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
    tenor.textContent = `${jumlahTenor} ${tipeTenor}`;
    bunga.textContent = `${jumlahBunga}%`;
    sifatBunga.textContent = `${jenisBunga} ${tipeTenor}`;

    let besaranBunga1Periode,
      besaranBunga,
      totalDapat,
      totalCicilan,
      cicilanBulanan,
      tempo;

    [
      besaranBunga1Periode,
      besaranBunga,
      totalDapat,
      totalCicilan,
      cicilanBulanan,
      tempo,
    ] = hitungTotalCicilan(
      pinjaman,
      mulaiGadai,
      jumlahTenor,
      tipeTenor,
      jumlahBunga,
      jenisBunga,
      biayaAdmin,
      besaranBunga1Periode,
      besaranBunga,
      totalDapat,
      totalCicilan,
      cicilanBulanan,
      tempo,
    );

    besaranBunga1Periode = String(besaranBunga1Periode).replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );
    besaranBunga = String(besaranBunga).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    totalDapat = String(totalDapat).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    totalCicilan = String(totalCicilan).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    cicilanBulanan = String(cicilanBulanan).replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );

    besarBunga.textContent = `Rp ${besaranBunga1Periode}`;

    tempo = dayjs(tempo, "DD-MM-YYYY", true);
    let tanggalTempo = tempo.date();
    let bulanTempo = inputBulan(tempo.month());
    let tahunTempo = tempo.year();

    const jumlahPinjaman = areaScrollBar.querySelector(".jumlahPinjaman span");

    const jumlahTotalCicilan = areaScrollBar.querySelector(
      ".jumlahTotalCicilan span",
    );
    const totalCicilanBulanan = areaScrollBar.querySelector(
      ".totalCicilanBulanan span",
    );
    const jatuhTempo = areaScrollBar.querySelector(".jatuhTempo span");

    jumlahPinjaman.textContent = `Rp ${totalDapat}`;
    jumlahTotalCicilan.textContent = `Rp ${totalCicilan}`;
    totalCicilanBulanan.textContent = `Rp ${cicilanBulanan}`;
    jatuhTempo.textContent = `${tanggalTempo} ${bulanTempo} ${tahunTempo}`;
  }
});

const kartu = document.querySelectorAll("#kumpulanKartu .kartu");
const layarGelap = document.querySelector("#layarGelap");

kartu.forEach((kartu) =>
  kartu.addEventListener("click", function () {
    if (kartu.dataset.pilihan === "simulasiGadai") {
      layarGelap.style.visibility = "visible";
      layarGelap.style.opacity = "1";
      simulasiGadai.style.visibility = "visible";
      simulasiGadai.style.opacity = "1";
    } else {
      layarGelap.style.visibility = "hidden";
      layarGelap.style.opacity = "0";
      simulasiGadai.style.visibility = "hidden";
      simulasiGadai.style.opacity = "0";
    }
  }),
);

backIcon.addEventListener("click", function () {
  simulasiGadai.classList.remove("active");
  setTimeout(() => {
    formPinjaman.style.display = "flex";
  }, 180);
  areaScrollBar.style.display = "none";
  backIcon.style.display = "none";
});

closeIcon.addEventListener("click", function () {
  layarGelap.style.visibility = "hidden";
  layarGelap.style.opacity = "0";
  simulasiGadai.style.visibility = "hidden";
  simulasiGadai.style.opacity = "0";
});
