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
  if (tipePinjamanForm.value === "krasida") {
    pilihantenor[0].style.display = "block";
    pilihantenor[1].style.display = "block";
    pilihantenor[1].required = true;
  } else {
    pilihantenor[0].style.display = "none";
    pilihantenor[1].style.display = "none";
    pilihantenor[1].required = false;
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

  if (pilihantenor[1].required === false) {
    valid = true;
  } else {
    if (parseInt(jumlahPengajuanForm.value.replace(/[.]/g, "")) < 1000000) {
      const jumlahPengajuan = document.querySelector(
        "#formPinjaman .jumlahPengajuan",
      );

      valid = false;

      setTimeout(() => {
        jumlahPengajuan.textContent = "Jumlah Pengajuan";
        jumlahPengajuan.style.color = "black";
      }, 4000);

      jumlahPengajuan.textContent =
        "*Cuma diatas Rp 1.000.000 yang bisa ikut tenor krasida";
      jumlahPengajuan.style.color = "red";

      return valid;
    }

    if (
      parseInt(jumlahTenorForm.value) >= 6 &&
      parseInt(jumlahTenorForm.value) <= 36
    ) {
      valid = true;
    } else {
      valid = false;

      setTimeout(() => {
        pilihantenor[0].textContent = "Pilih Tenor (bulan)";
        pilihantenor[0].style.color = "black";
      }, 4000);

      pilihantenor[0].textContent =
        "*Cuma bisa diatas 6 bulan dan dibawah 36 bulan";
      pilihantenor[0].style.color = "red";
    }
  }

  return valid;
};

const inputTipePinjaman = (jumlahTenor, tipeTenor, jumlahBunga, jenisBunga) => {
  switch (tipePinjamanForm.value) {
    case "reguler":
      jumlahTenor = 120;
      tipeTenor = "hari";
      jumlahBunga = 1.1;
      jenisBunga = "per 15";
      break;
    case "fleksibel":
      jumlahTenor = 180;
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

const hitungTotalCicilan = (
  pinjaman,
  mulaiGadai,
  jumlahTenor,
  tipeTenor,
  jumlahBunga,
  jenisBunga,
  totalCicilan,
  cicilanBulanan,
  tempo,
) => {
  if (tipeTenor === "hari" && jenisBunga === "per 15") {
    let totalBunga = pinjaman * (jumlahBunga / 100) * (jumlahTenor / 15);
    totalCicilan = pinjaman + totalBunga;
    cicilanBulanan = totalCicilan / (jumlahTenor / 30);
    tempo = mulaiGadai.add(jumlahTenor, "day").format("DD-MM-YYYY");
  } else if (tipeTenor === "hari" && jenisBunga === "per 1") {
    pinjaman = pinjaman * (90 / 100);
    let totalBunga = pinjaman * (jumlahBunga / 100) * jumlahTenor;
    totalCicilan = pinjaman + totalBunga;
    cicilanBulanan = totalCicilan / (jumlahTenor / 30);
    tempo = mulaiGadai.add(jumlahTenor, "day").format("DD-MM-YYYY");
  } else if (tipeTenor === "bulan" && jenisBunga === "per 1") {
    let totalBunga = pinjaman * (jumlahBunga / 100) * jumlahTenor;
    totalCicilan = pinjaman + totalBunga;
    cicilanBulanan = totalCicilan / jumlahTenor;
    tempo = mulaiGadai.add(jumlahTenor, "month").format("DD-MM-YYYY");
  }
  return [parseInt(totalCicilan), parseInt(cicilanBulanan), tempo];
};

jumlahPengajuanForm.addEventListener("input", function () {
  jumlahPengajuanForm.value = jumlahPengajuanForm.value.replace(/[^0-9]/g, "");

  jumlahPengajuanForm.value = jumlahPengajuanForm.value.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    ".",
  );
});

jumlahTenorForm.addEventListener("input", function () {
  jumlahTenorForm.value = jumlahTenorForm.value.replace(/[^0-9]/g, "");
});

const closeIcon = document.querySelector("#simulasiGadai .closeIcon");
const backIcon = document.querySelector("#simulasiGadai .back");

formPinjaman.addEventListener("submit", function (e) {
  e.preventDefault();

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
      }, 5000);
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
    const jumlahPinjaman = areaScrollBar.querySelector(".jumlahPinjaman span");
    const tenor = areaScrollBar.querySelector(".tenor span");

    const bunga = areaScrollBar.querySelector(".bunga span");
    const sifatBunga = areaScrollBar.querySelector(".sifatBunga span");

    let jumlahTenor, tipeTenor, jumlahBunga, jenisBunga;

    [jumlahTenor, tipeTenor, jumlahBunga, jenisBunga] = inputTipePinjaman(
      jumlahTenor,
      tipeTenor,
      jumlahBunga,
      jenisBunga,
    );

    tanggalPinjaman.textContent = `${tanggalMulai} ${bulanMulai} ${tahunMulai}`;

    jumlahPengajuan.textContent = `Rp ${jumlahPengajuanForm.value}`;

    let pinjaman = parseInt(jumlahPengajuanForm.value.replace(/[.]/g, ""));

    if (tipePinjamanForm.value === "fleksibel") {
      pinjaman = pinjaman * (90 / 100);
      pinjaman = String(pinjaman).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      jumlahPinjaman.textContent = `Rp ${pinjaman}`;
    } else {
      jumlahPinjaman.textContent = `Rp ${jumlahPengajuanForm.value}`;
    }

    tenor.textContent = `${jumlahTenor} ${tipeTenor}`;
    bunga.textContent = `${jumlahBunga}%`;
    sifatBunga.textContent = `${jenisBunga} ${tipeTenor}`;

    pinjaman = parseInt(jumlahPengajuanForm.value.replace(/[.]/g, ""));

    let totalCicilan, cicilanBulanan, tempo;

    [totalCicilan, cicilanBulanan, tempo] = hitungTotalCicilan(
      pinjaman,
      mulaiGadai,
      jumlahTenor,
      tipeTenor,
      jumlahBunga,
      jenisBunga,
      totalCicilan,
      cicilanBulanan,
      tempo,
    );

    totalCicilan = String(totalCicilan).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    cicilanBulanan = String(cicilanBulanan).replace(
      /\B(?=(\d{3})+(?!\d))/g,
      ".",
    );

    tempo = dayjs(tempo, "DD-MM-YYYY", true);
    let tanggalTempo = tempo.date();
    let bulanTempo = inputBulan(tempo.month());
    let tahunTempo = tempo.year();

    const jumlahTotalCicilan = areaScrollBar.querySelector(
      ".jumlahTotalCicilan span",
    );
    const totalCicilanBulanan = areaScrollBar.querySelector(
      ".totalCicilanBulanan span",
    );
    const jatuhTempo = areaScrollBar.querySelector(".jatuhTempo span");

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
