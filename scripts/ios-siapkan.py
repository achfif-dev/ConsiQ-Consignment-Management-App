# Dijalankan CI setelah `cap add ios`: izin, mode latar belakang, dan registrasi Background Runner.
import json, plistlib

label = json.load(open("capacitor.config.json"))["plugins"]["BackgroundRunner"]["label"]

p = "ios/App/App/Info.plist"
with open(p, "rb") as f:
    info = plistlib.load(f)
info.update({
    "NSCameraUsageDescription": "Kamera dipakai untuk mengambil foto kunjungan toko.",
    "NSPhotoLibraryUsageDescription": "Galeri dipakai untuk memilih foto toko atau logo.",
    "NSPhotoLibraryAddUsageDescription": "Dipakai untuk menyimpan gambar yang Anda bagikan.",
    "NSLocationWhenInUseUsageDescription": "Komponen sinkron latar belakang memuat fungsi lokasi; aplikasi tidak melacak lokasi Anda.",
    "UIBackgroundModes": ["fetch", "processing"],
    "BGTaskSchedulerPermittedIdentifiers": [label],
})
with open(p, "wb") as f:
    plistlib.dump(info, f)

p = "ios/App/App/AppDelegate.swift"
s = open(p).read()
s = s.replace("import Capacitor\n", "import Capacitor\nimport CapacitorBackgroundRunner\n", 1)
awal = "didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {\n"
assert awal in s, "Format AppDelegate berubah"
s = s.replace(awal, awal + "        BackgroundRunnerPlugin.registerBackgroundTask()\n"
    "        BackgroundRunnerPlugin.handleApplicationDidFinishLaunching(launchOptions: launchOptions)\n", 1)
open(p, "w").write(s)
