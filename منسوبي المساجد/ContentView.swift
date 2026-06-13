import SwiftUI
import MapKit
import CoreLocation
import PhotosUI
import Combine

private enum PersistKeys {
    static let mapCenterLat = "mapCenterLat"
    static let mapCenterLon = "mapCenterLon"
    static let favorites = "favorites_list"
    static let mapStyle = "map_style_option"
}

enum MapStyleOption: String, CaseIterable, Identifiable, Codable {
    case standard = "عادي"
    case satellite = "قمر صناعي"
    var id: String { rawValue }
}

final class InlineLocationManager: NSObject, ObservableObject, CLLocationManagerDelegate {
    @Published var lastLocation: CLLocation?
    private let manager = CLLocationManager()

    override init() {
        super.init()
        manager.delegate = self
    }

    func requestWhenInUse() {
        if manager.authorizationStatus == .notDetermined {
            manager.requestWhenInUseAuthorization()
        }
    }

    func start() {
        requestWhenInUse()
        manager.startUpdatingLocation()
    }

    func stop() {
        manager.stopUpdatingLocation()
    }

    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        if let loc = locations.last {
            DispatchQueue.main.async { self.lastLocation = loc }
        }
    }
}

struct ContentView: View {
    @State private var region = MKCoordinateRegion(
        center: CLLocationCoordinate2D(latitude: 24.71360, longitude: 46.67530),
        span: MKCoordinateSpan(latitudeDelta: 0.2, longitudeDelta: 0.2)
    )
    @State private var isLocationEnabled = false
    @State private var timerText = "00:00"
    @State private var showingSnackBar = false
    @State private var snackBarMessage = ""
    @State private var manualCoordSheet = false

    // Simple timer demo
    @State private var seconds = 0
    @State private var timerRunning = false
    @State private var timer: Timer?

    // Favorites & navigation
    @State private var favorites: [FavoritePlace] = []
    @State private var showFavoritesSheet = false
    @State private var showInfo = false

    // Photos
    @State private var showPhotoSheet = false
    @State private var selectedImage: UIImage? = nil

    // Extra sheets
    @State private var showSchedule = false
    @State private var showIdentity = false

    @State private var mapStyleOption: MapStyleOption = .standard
    @State private var showFullMap = false
    @State private var showGPSPage = false

    @StateObject private var inlineLocation = InlineLocationManager()
    @State private var awaitingMyLocation = false

    // Marker for the center
    private var annotations: [IdentifiableAnnotation] {
        [IdentifiableAnnotation(coordinate: region.center)]
    }
    
    private func saveCurrentAsFavorite() {
        let place = FavoritePlace(
            id: UUID(),
            name: "نقطة #\(favorites.count + 1)",
            latitude: region.center.latitude,
            longitude: region.center.longitude,
            note: nil
        )
        favorites.append(place)
        persistFavorites()
    }
    
    private func loadPersistedCenter() {
        let d = UserDefaults.standard
        let lat = d.double(forKey: PersistKeys.mapCenterLat)
        let lon = d.double(forKey: PersistKeys.mapCenterLon)
        if d.object(forKey: PersistKeys.mapCenterLat) != nil && d.object(forKey: PersistKeys.mapCenterLon) != nil {
            region.center = CLLocationCoordinate2D(latitude: lat, longitude: lon)
        }
    }

    private func persistCenter() {
        let d = UserDefaults.standard
        d.set(region.center.latitude, forKey: PersistKeys.mapCenterLat)
        d.set(region.center.longitude, forKey: PersistKeys.mapCenterLon)
    }

    private func loadFavorites() {
        let d = UserDefaults.standard
        if let data = d.data(forKey: PersistKeys.favorites) {
            if let decoded = try? JSONDecoder().decode([FavoritePlace].self, from: data) {
                favorites = decoded
            }
        }
    }

    private func persistFavorites() {
        let d = UserDefaults.standard
        if let data = try? JSONEncoder().encode(favorites) {
            d.set(data, forKey: PersistKeys.favorites)
        }
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 16) {
                    // Map
                    ZStack(alignment: .top) {
                        Map(coordinateRegion: $region, annotationItems: annotations) { item in
                            MapMarker(coordinate: item.coordinate, tint: .red)
                        }
                        .frame(height: 320)
                        .clipShape(RoundedRectangle(cornerRadius: 16))

                        // Floating info bubble (distance + coords)
                        VStack(spacing: 6) {
                            Text("المسافة: 0.0 متر")
                                .font(.system(size: 16, weight: .medium))
                                .foregroundStyle(.white.opacity(0.8))
                            Text("\(region.center.latitude), \(region.center.longitude)")
                                .font(.system(size: 15))
                                .foregroundStyle(.white)
                        }
                        .padding(12)
                        .background(.black.opacity(0.6))
                        .clipShape(RoundedRectangle(cornerRadius: 14))
                        .padding(.top, 12)

                        // Map style toggle (top-left)
                        HStack(spacing: 8) {
                            ForEach([MapStyleOption.standard, MapStyleOption.satellite], id: \.id) { option in
                                Button {
                                    mapStyleOption = option
                                    UserDefaults.standard.set(option.rawValue, forKey: PersistKeys.mapStyle)
                                } label: {
                                    Text(option.rawValue)
                                        .font(.caption).bold()
                                        .padding(.horizontal, 10)
                                        .padding(.vertical, 6)
                                        .background(mapStyleOption == option ? Color.blue.opacity(0.85) : Color.secondary.opacity(0.25))
                                        .foregroundStyle(.white)
                                        .clipShape(Capsule())
                                }
                            }
                        }
                        .padding(.top, 12)
                        .padding(.leading, 12)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        
                        // GPS circular button (top-left below style)
                        HStack {
                            Button {
                                showGPSPage = true
                            } label: {
                                Text("GPS")
                                    .font(.system(size: 14, weight: .bold))
                                    .padding(14)
                                    .background(Color.black.opacity(0.85))
                                    .foregroundStyle(.white)
                                    .clipShape(Circle())
                                    .shadow(radius: 2)
                                    .accessibilityLabel("GPS")
                            }
                            .padding(.leading, 12)
                            .padding(.top, 56) // slightly below the style chips
                            Spacer()
                        }
                        .frame(maxWidth: .infinity)

                        MapCenteredTitleView()
                            .padding(.top, 4)
                            .frame(maxWidth: .infinity, alignment: .top)
                            .zIndex(10)

                        // Zoom to fullscreen button (top-right under logo)
                        HStack {
                            Spacer()
                            Button {
                                showFullMap = true
                            } label: {
                                Image(systemName: "arrow.up.left.and.arrow.down.right")
                                    .font(.system(size: 16, weight: .bold))
                                    .padding(10)
                                    .background(.ultraThinMaterial)
                                    .clipShape(Circle())
                                    .shadow(radius: 2)
                            }
                            .padding(.trailing, 12)
                            .padding(.top, 60)
                        }
                        
                        // My Location button (top-right below fullscreen)
                        HStack {
                            Spacer()
                            Button {
                                awaitingMyLocation = true
                                inlineLocation.start()
                                if let loc = inlineLocation.lastLocation?.coordinate {
                                    withAnimation {
                                        region = MKCoordinateRegion(center: loc, span: MKCoordinateSpan(latitudeDelta: 0.01, longitudeDelta: 0.01))
                                    }
                                    awaitingMyLocation = false
                                    inlineLocation.stop()
                                }
                            } label: {
                                Image(systemName: "location.circle.fill")
                                    .font(.system(size: 18, weight: .bold))
                                    .padding(10)
                                    .background(.ultraThinMaterial)
                                    .clipShape(Circle())
                                    .shadow(radius: 2)
                            }
                            .padding(.trailing, 12)
                            .padding(.top, 108)
                        }
                    }
                    .onChange(of: region.center.latitude) { _, _ in
                        persistCenter()
                    }
                    .onChange(of: region.center.longitude) { _, _ in
                        persistCenter()
                    }
                    .onChange(of: inlineLocation.lastLocation) { _, newLoc in
                        guard awaitingMyLocation, let coord = newLoc?.coordinate else { return }
                        withAnimation {
                            region = MKCoordinateRegion(center: coord, span: MKCoordinateSpan(latitudeDelta: 0.01, longitudeDelta: 0.01))
                        }
                        awaitingMyLocation = false
                        inlineLocation.stop()
                    }

                    // First row buttons
                    HStack(spacing: 16) {
                        IconTile(systemName: "square.and.arrow.down", label: "حفظ")
                            .onTapGesture {
                                saveCurrentAsFavorite()
                                snackBarMessage = "تم حفظ الموقع"
                                showSnackBar()
                            }
                        IconTile(systemName: "magnifyingglass", label: "بحث")
                        IconTile(systemName: "star.fill", label: "المحفوظ", color: .yellow)
                            .onTapGesture { showFavoritesSheet = true }
                        IconTile(systemName: "exclamationmark.triangle.fill", label: "معلومات", color: .yellow)
                            .onTapGesture { showInfo = true }
                    }

                    // Second row buttons
                    HStack(spacing: 16) {
                        IconTile(systemName: "camera.fill", label: "رفع صور")
                            .onTapGesture { showPhotoSheet = true }
                        IconTile(systemName: "iphone", label: "الهوية")
                            .onTapGesture { showIdentity = true }
                        IconTile(systemName: "calendar", label: "الجدول")
                            .onTapGesture { showSchedule = true }
                        TimerTile(timerText: timerText)
                            .onTapGesture { showSchedule = true }
                    }

                    // Toggle row
                    HStack(spacing: 12) {
                        Toggle(isOn: $isLocationEnabled) {
                            Text("تفعيل الموقع والاهتزاز")
                                .font(.system(size: 16))
                        }
                        .tint(.green)

                        Spacer()
                        Image(systemName: "location.fill")
                            .foregroundStyle(.blue)
                    }
                    .padding(.horizontal, 8)
                    .onChange(of: isLocationEnabled) { _, newValue in
                        toggleLocation(newValue)
                    }

                    // Manual coordinates button
                    Button {
                        manualCoordSheet = true
                    } label: {
                        HStack {
                            Text("إدخال إحداثيات يدوي")
                            Spacer(minLength: 10)
                            Image(systemName: "map")
                                .foregroundStyle(.blue)
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 16)
                        .padding(.horizontal, 16)
                        .background(Color(uiColor: .systemGray6))
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    }

                    // Big red stop button
                    Button {
                        isLocationEnabled = false
                        stopTimer()
                        snackBarMessage = "تم إيقاف جميع التفعيلات"
                        showSnackBar()
                    } label: {
                        HStack {
                            Image(systemName: "stop.circle.fill")
                                .foregroundStyle(.white)
                            Text("إيقاف جميع التفعيلات")
                                .font(.system(size: 18, weight: .bold))
                        }
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 18)
                        .background(Color.red)
                        .foregroundStyle(.white)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                    }
                }
                .padding(.horizontal, 20)
                .padding(.vertical, 12)
            }
            .toolbarBackground(.black, for: .navigationBar)
            .toolbarBackground(.visible, for: .navigationBar)
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button {
                        // Close action
                    } label: {
                        Image(systemName: "xmark")
                            .foregroundStyle(.white)
                    }
                }
            }
            .onAppear {
                loadPersistedCenter()
                loadFavorites()
                if let raw = UserDefaults.standard.string(forKey: PersistKeys.mapStyle),
                   let opt = MapStyleOption(rawValue: raw) {
                    mapStyleOption = opt
                }
                inlineLocation.requestWhenInUse()
            }
            .onChange(of: favorites) { _, _ in
                persistFavorites()
            }
            .sheet(isPresented: $manualCoordSheet) {
                ManualCoordinateSheet(region: $region)
            }
            .sheet(isPresented: $showFavoritesSheet) {
                FavoritesSheet(favorites: $favorites, onSelect: { place in
                    withAnimation {
                        region.center = CLLocationCoordinate2D(latitude: place.latitude, longitude: place.longitude)
                    }
                })
            }
            .sheet(isPresented: $showInfo) {
                InfoDetailsView(center: region.center)
                    .presentationDetents([.medium, .large])
            }
            .sheet(isPresented: $showPhotoSheet) {
                PhotoPickerSheet(selectedImage: $selectedImage)
            }
            .sheet(isPresented: $showSchedule) {
                ScheduleView(timerText: $timerText, start: startTimer, stop: stopTimer, running: timerRunning)
                    .presentationDetents([.medium, .large])
            }
            .sheet(isPresented: $showIdentity) {
                IdentityView()
            }
            .sheet(isPresented: $showFullMap) {
                FullScreenMap(
                    region: $region,
                    mapStyleOption: $mapStyleOption,
                    annotations: annotations,
                    onSave: { coord in
                        let place = FavoritePlace(
                            id: UUID(),
                            name: "نقطة #\(favorites.count + 1)",
                            latitude: coord.latitude,
                            longitude: coord.longitude,
                            note: nil
                        )
                        favorites.append(place)
                        persistFavorites()
                        snackBarMessage = "تم حفظ الموقع"
                        showSnackBar()
                        // Optional: haptic feedback
                        haptic()
                    },
                    onDismissSave: {
                        persistCenter()
                    }
                )
            }
            .sheet(isPresented: $showGPSPage) {
                GPSPageView(imageName: "gpsBannerImage")
            }
            .overlay(alignment: .bottom) {
                if showingSnackBar {
                    Text(snackBarMessage)
                        .padding(.horizontal, 16)
                        .padding(.vertical, 10)
                        .background(.black.opacity(0.85))
                        .foregroundStyle(.white)
                        .clipShape(Capsule())
                        .padding(.bottom, 20)
                        .transition(.move(edge: .bottom).combined(with: .opacity))
                }
            }
        }
    }

    private func toggleLocation(_ enabled: Bool) {
        if enabled {
            haptic()
            inlineLocation.start()
            startTimer()
        } else {
            inlineLocation.stop()
            stopTimer()
        }
    }

    private func haptic() {
        #if os(iOS)
        let generator = UIImpactFeedbackGenerator(style: .medium)
        generator.impactOccurred()
        #endif
    }

    private func startTimer() {
        timer?.invalidate()
        timerRunning = true
        seconds = 0
        timerText = formattedTime(seconds)
        timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { _ in
            seconds += 1
            timerText = formattedTime(seconds)
        }
    }

    private func stopTimer() {
        timer?.invalidate()
        timer = nil
        timerRunning = false
        timerText = "00:00"
    }

    private func formattedTime(_ totalSeconds: Int) -> String {
        let m = totalSeconds / 60
        let s = totalSeconds % 60
        return String(format: "%02d:%02d", m, s)
    }

    private func showSnackBar() {
        withAnimation { showingSnackBar = true }
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.6) {
            withAnimation { showingSnackBar = false }
        }
    }
}

// MARK: - Helper types & tiles
struct IdentifiableAnnotation: Identifiable {
    let id = UUID()
    let coordinate: CLLocationCoordinate2D
}

struct IconTile: View {
    let systemName: String
    let label: String
    var color: Color? = nil

    var body: some View {
        VStack(spacing: 6) {
            RoundedRectangle(cornerRadius: 16)
                .fill(Color(uiColor: .systemGray6))
                .frame(width: 70, height: 70)
                .overlay(
                    Image(systemName: systemName)
                        .font(.system(size: 28))
                        .foregroundStyle(color ?? .primary)
                )
            Text(label)
                .font(.system(size: 13))
        }
    }
}

struct TimerTile: View {
    let timerText: String

    var body: some View {
        VStack(spacing: 6) {
            RoundedRectangle(cornerRadius: 16)
                .stroke(Color.red, lineWidth: 1)
                .background(RoundedRectangle(cornerRadius: 16).fill(Color.red.opacity(0.15)))
                .frame(width: 70, height: 70)
                .overlay(
                    Text(timerText)
                        .font(.system(size: 18, weight: .bold))
                        .foregroundStyle(.red)
                )
            Text("الجدول")
                .font(.system(size: 13))
        }
    }
}

struct ManualCoordinateSheet: View {
    @Binding var region: MKCoordinateRegion
    @State private var latText: String = ""
    @State private var lonText: String = ""
    @State private var showInvalidAlert = false

    var body: some View {
        NavigationStack {
            Form {
                Section("إحداثيات") {
                    TextField("خط العرض", text: $latText)
                        .keyboardType(.decimalPad)
                    TextField("خط الطول", text: $lonText)
                        .keyboardType(.decimalPad)
                }
            }
            .navigationTitle("إدخال إحداثيات يدوي")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("تم") { applyCoords() }
                }
            }
        }
        .alert("إدخال غير صالح", isPresented: $showInvalidAlert) {
            Button("حسناً", role: .cancel) { }
        } message: {
            Text("تأكد من كتابة أرقام صحيحة للإحداثيات.")
        }
        .onAppear {
            latText = String(format: "%.5f", region.center.latitude)
            lonText = String(format: "%.5f", region.center.longitude)
        }
    }

    private func applyCoords() {
        if let lat = Double(latText), let lon = Double(lonText) {
            withAnimation {
                region.center = CLLocationCoordinate2D(latitude: lat, longitude: lon)
            }
        } else {
            showInvalidAlert = true
        }
    }
}

struct FavoritePlace: Identifiable, Equatable, Codable {
    let id: UUID
    var name: String
    var latitude: Double
    var longitude: Double
    var note: String?
}

struct FavoritesSheet: View {
    @Binding var favorites: [FavoritePlace]
    var onSelect: (FavoritePlace) -> Void

    var body: some View {
        NavigationStack {
            List {
                if favorites.isEmpty {
                    ContentUnavailableView("لا توجد نقاط مفضلة", systemImage: "star", description: Text("احفظ نقطة من زر حفظ"))
                } else {
                    ForEach(favorites) { place in
                        Button {
                            onSelect(place)
                        } label: {
                            HStack {
                                Image(systemName: "mappin.circle.fill").foregroundStyle(.red)
                                VStack(alignment: .leading) {
                                    Text(place.name).font(.headline)
                                    Text(String(format: "%.5f, %.5f", place.latitude, place.longitude))
                                        .font(.subheadline)
                                        .foregroundStyle(.secondary)
                                }
                                Spacer()
                            }
                        }
                        .swipeActions {
                            Button(role: .destructive) {
                                if let idx = favorites.firstIndex(of: place) {
                                    favorites.remove(at: idx)
                                }
                            } label: { Label("حذف", systemImage: "trash") }
                        }
                    }
                }
            }
            .navigationTitle("المحفوظ")
        }
    }
}

struct InfoDetailsView: View {
    let center: CLLocationCoordinate2D
    @State private var note: String = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("الموقع الحالي") {
                    HStack {
                        Label("الإحداثيات", systemImage: "location")
                        Spacer()
                        Text(String(format: "%.5f, %.5f", center.latitude, center.longitude))
                            .monospaced()
                    }
                    Link(destination: URL(string: "http://maps.apple.com/?ll=\(center.latitude),\(center.longitude)")!) {
                        Label("فتح في الخرائط", systemImage: "map")
                    }
                }

                Section("ملاحظات") {
                    TextField("اكتب ملاحظة", text: $note, axis: .vertical)
                        .lineLimit(3...6)
                }
            }
            .navigationTitle("آيون نت - AYUN.NAT")
        }
    }
}

struct PhotoPickerSheet: View {
    @Binding var selectedImage: UIImage?
    @State private var showPicker = false
    @State private var pickerItem: PhotosPickerItem? = nil

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                if let image = selectedImage {
                    Image(uiImage: image)
                        .resizable()
                        .scaledToFit()
                        .frame(maxHeight: 280)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .padding(.horizontal)
                } else {
                    ContentUnavailableView("لا توجد صورة", systemImage: "photo")
                }

                HStack(spacing: 12) {
                    PhotosPicker(selection: $pickerItem, matching: .images) {
                        Label("اختيار من الصور", systemImage: "photo.on.rectangle")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .onChange(of: pickerItem) { _, newValue in
                        guard let newValue else { return }
                        Task {
                            if let data = try? await newValue.loadTransferable(type: Data.self),
                               let img = UIImage(data: data) {
                                selectedImage = img
                            }
                        }
                    }

                    Button {
                        // Camera capture fallback using UIImagePickerController
                        showPicker = true
                    } label: {
                        Label("التقاط صورة", systemImage: "camera")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                }
                .padding(.horizontal)

                Spacer()
            }
            .navigationTitle("رفع صور")
        }
        .sheet(isPresented: $showPicker) {
            LegacyImagePicker(image: $selectedImage)
        }
    }
}

struct LegacyImagePicker: UIViewControllerRepresentable {
    @Binding var image: UIImage?

    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
        picker.sourceType = .camera
        picker.delegate = context.coordinator
        return picker
    }

    func updateUIViewController(_ uiViewController: UIImagePickerController, context: Context) {}

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    class Coordinator: NSObject, UINavigationControllerDelegate, UIImagePickerControllerDelegate {
        let parent: LegacyImagePicker
        init(_ parent: LegacyImagePicker) { self.parent = parent }
        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey : Any]) {
            if let img = info[.originalImage] as? UIImage {
                parent.image = img
            }
            picker.dismiss(animated: true)
        }
        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) {
            picker.dismiss(animated: true)
        }
    }
}

struct ScheduleView: View {
    @Binding var timerText: String
    let start: () -> Void
    let stop: () -> Void
    let running: Bool

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                Text("الجدول")
                    .font(.title2).bold()
                Text(timerText)
                    .font(.system(size: 42, weight: .bold, design: .rounded))
                    .monospacedDigit()
                HStack(spacing: 16) {
                    Button(action: start) {
                        Label("بدء", systemImage: "play.fill")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.borderedProminent)
                    .disabled(running)

                    Button(action: stop) {
                        Label("إيقاف", systemImage: "stop.fill")
                            .frame(maxWidth: .infinity)
                    }
                    .buttonStyle(.bordered)
                    .tint(.red)
                    .disabled(!running)
                }
                .padding(.horizontal)

                Spacer()
            }
            .padding(.top, 24)
            .navigationTitle("آيون نت - AYUN.NAT")
        }
    }
}

struct IdentityView: View {
    @State private var fullName: String = ""
    @State private var phone: String = ""
    @State private var nationalId: String = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("البيانات الشخصية") {
                    TextField("الاسم الكامل", text: $fullName)
                    TextField("رقم الجوال", text: $phone)
                        .keyboardType(.phonePad)
                    TextField("الهوية الوطنية", text: $nationalId)
                        .keyboardType(.numberPad)
                }
            }
            .navigationTitle("الهوية")
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button("حفظ") {
                        // احفظ البيانات كما تريد (UserDefaults/شبكة)
                    }
                }
            }
        }
    }
}

struct FullScreenMap: View {
    @Binding var region: MKCoordinateRegion
    @Binding var mapStyleOption: MapStyleOption
    let annotations: [IdentifiableAnnotation]
    let onSave: (CLLocationCoordinate2D) -> Void
    let onDismissSave: () -> Void

    @Environment(\.dismiss) private var dismiss

    private func currentCenter() -> CLLocationCoordinate2D {
        return region.center
    }

    var body: some View {
        NavigationStack {
            Map(coordinateRegion: $region, annotationItems: annotations) { item in
                MapMarker(coordinate: item.coordinate, tint: .red)
            }
            .ignoresSafeArea()
            .toolbar {
                ToolbarItem(placement: .topBarLeading) {
                    Button {
                        onDismissSave()
                        dismiss()
                    } label: {
                        Image(systemName: "xmark")
                            .font(.headline)
                    }
                }
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        onSave(currentCenter())
                        onDismissSave()
                        dismiss()
                    } label: {
                        Label("حفظ", systemImage: "square.and.arrow.down")
                            .labelStyle(.titleAndIcon)
                    }
                }
            }
        }
    }
}

struct MapCenteredTitleView: View {
    var body: some View {
        HStack {
            Spacer()
            HStack(spacing: 8) {
                Text("آيون نت - AYUN.NAT")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(.white)
                    .lineLimit(1)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(.black.opacity(0.5))
            .clipShape(RoundedRectangle(cornerRadius: 10))
            .shadow(radius: 3)
            Spacer()
        }
    }
}

struct GPSPageView: View {
    let imageName: String

    var body: some View {
        NavigationStack {
            VStack(spacing: 16) {
                if let uiImage = UIImage(named: imageName) {
                    Image(uiImage: uiImage)
                        .resizable()
                        .scaledToFit()
                        .frame(maxHeight: 280)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .padding()
                } else {
                    ContentUnavailableView("GPS", systemImage: "location.circle", description: Text("لا توجد صورة متاحة"))
                }
                Text("معلومات GPS")
                    .font(.headline)
                Spacer()
            }
            .navigationTitle("GPS")
        }
    }
}

#Preview {
    ContentView()
}
