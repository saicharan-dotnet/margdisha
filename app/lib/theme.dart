import 'package:material_ui/material_ui.dart';

/// The website's colours (src/styles.css), so the app looks like margdisha.com:
/// deep teal for trust, marigold for "act now" highlights, sage-tinted neutrals.
@immutable
class Md extends ThemeExtension<Md> {
  const Md({
    required this.bg,
    required this.surface,
    required this.surface2,
    required this.text,
    required this.muted,
    required this.line,
    required this.brand,
    required this.brandInk,
    required this.brandSoft,
    required this.marigold,
    required this.marigoldSoft,
    required this.marigoldInk,
    required this.ok,
    required this.okBg,
    required this.warn,
    required this.warnBg,
    required this.bad,
    required this.badBg,
    required this.govt,
    required this.sch,
    required this.exam,
  });
  final Color bg,
      surface,
      surface2,
      text,
      muted,
      line,
      brand,
      brandInk,
      brandSoft,
      marigold,
      marigoldSoft,
      marigoldInk;
  final Color ok, okBg, warn, warnBg, bad, badBg, govt, sch, exam;

  static const light = Md(
    bg: Color(0xFFF2F5F3),
    surface: Color(0xFFFFFFFF),
    surface2: Color(0xFFE8EEEA),
    text: Color(0xFF14211F),
    muted: Color(0xFF556461),
    line: Color(0xFFD9E1DD),
    brand: Color(0xFF0E5A52),
    brandInk: Color(0xFFFFFFFF),
    brandSoft: Color(0xFFDCECE8),
    marigold: Color(0xFFE39B16),
    marigoldSoft: Color(0xFFFBEFD6),
    marigoldInk: Color(0xFF7A4F00),
    ok: Color(0xFF17703F),
    okBg: Color(0xFFDFF2E6),
    warn: Color(0xFF8A5600),
    warnBg: Color(0xFFFCEFD2),
    bad: Color(0xFFA3322B),
    badBg: Color(0xFFFBE4E1),
    govt: Color(0xFF0E5A52),
    sch: Color(0xFF8A5600),
    exam: Color(0xFF2F4F8F),
  );
  static const dark = Md(
    bg: Color(0xFF1C2A28),
    surface: Color(0xFF253634),
    surface2: Color(0xFF2F4441),
    text: Color(0xFFEEF4F2),
    muted: Color(0xFFB0C2BE),
    line: Color(0xFF3C534F),
    brand: Color(0xFF5FC7B5),
    brandInk: Color(0xFF062521),
    brandSoft: Color(0xFF22504A),
    marigold: Color(0xFFF2B84B),
    marigoldSoft: Color(0xFF4A3916),
    marigoldInk: Color(0xFFF6D38D),
    ok: Color(0xFF6FD39B),
    okBg: Color(0xFF1F4430),
    warn: Color(0xFFF0C060),
    warnBg: Color(0xFF4A3A18),
    bad: Color(0xFFF19189),
    badBg: Color(0xFF4B2826),
    govt: Color(0xFF5FC7B5),
    sch: Color(0xFFF2B84B),
    exam: Color(0xFF93B3F0),
  );

  /// Badge red used for the "Hot job alert" pill on the website (#c0392b, white text).
  static const hot = Color(0xFFC0392B);

  Color kind(String k) => k == 'job'
      ? govt
      : k == 'exam'
      ? exam
      : sch;

  @override
  Md copyWith() => this;
  @override
  Md lerp(ThemeExtension<Md>? other, double t) =>
      other is Md && t > .5 ? other : this;
}

extension MdContext on BuildContext {
  Md get md => Theme.of(this).extension<Md>()!;
}

ThemeData buildTheme(Brightness b) {
  final c = b == Brightness.light ? Md.light : Md.dark;
  final scheme =
      ColorScheme.fromSeed(
        seedColor: const Color(0xFF0E5A52),
        brightness: b,
      ).copyWith(
        primary: c.brand,
        onPrimary: c.brandInk,
        primaryContainer: c.brandSoft,
        onPrimaryContainer: c.text,
        secondary: c.marigold,
        secondaryContainer: c.marigoldSoft,
        onSecondaryContainer: c.marigoldInk,
        surface: c.surface,
        onSurface: c.text,
        onSurfaceVariant: c.muted,
        outline: c.line,
        outlineVariant: c.line,
        error: c.bad,
        errorContainer: c.badBg,
        onErrorContainer: c.bad,
        surfaceContainerHighest: c.surface2,
      );
  final shape = RoundedRectangleBorder(
    borderRadius: BorderRadius.circular(14),
    side: BorderSide(color: c.line),
  );
  return ThemeData(
    useMaterial3: true,
    brightness: b,
    colorScheme: scheme,
    scaffoldBackgroundColor: c.bg,
    extensions: [c],
    appBarTheme: AppBarTheme(
      backgroundColor: c.surface,
      foregroundColor: c.text,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 1,
      shape: Border(bottom: BorderSide(color: c.line)),
      titleTextStyle: TextStyle(
        color: c.text,
        fontSize: 20,
        fontWeight: FontWeight.w800,
        letterSpacing: -.2,
      ),
    ),
    cardTheme: CardThemeData(
      color: c.surface,
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      shape: shape,
      margin: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
    ),
    navigationBarTheme: NavigationBarThemeData(
      backgroundColor: c.surface,
      indicatorColor: c.brandSoft,
      surfaceTintColor: Colors.transparent,
      elevation: 3,
      iconTheme: WidgetStateProperty.resolveWith(
        (s) => IconThemeData(
          color: s.contains(WidgetState.selected) ? c.brand : c.muted,
        ),
      ),
      labelTextStyle: WidgetStateProperty.resolveWith(
        (s) => TextStyle(
          fontSize: 12,
          fontWeight: s.contains(WidgetState.selected)
              ? FontWeight.w700
              : FontWeight.w500,
          color: s.contains(WidgetState.selected) ? c.brand : c.muted,
        ),
      ),
    ),
    chipTheme: ChipThemeData(
      backgroundColor: c.surface,
      selectedColor: c.brand,
      side: BorderSide(color: c.line),
      shape: const StadiumBorder(),
      labelStyle: TextStyle(color: c.text, fontWeight: FontWeight.w600),
      secondaryLabelStyle: TextStyle(
        color: c.brandInk,
        fontWeight: FontWeight.w700,
      ),
      checkmarkColor: c.brandInk,
      showCheckmark: false,
    ),
    filledButtonTheme: FilledButtonThemeData(
      style: FilledButton.styleFrom(
        backgroundColor: c.brand,
        foregroundColor: c.brandInk,
        minimumSize: const Size.fromHeight(48),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 15),
      ),
    ),
    outlinedButtonTheme: OutlinedButtonThemeData(
      style: OutlinedButton.styleFrom(
        foregroundColor: c.brand,
        minimumSize: const Size.fromHeight(46),
        side: BorderSide(color: c.brand),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
        textStyle: const TextStyle(fontWeight: FontWeight.w600),
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: c.surface,
      border: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: c.line),
      ),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: c.line),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: BorderSide(color: c.brand, width: 2),
      ),
    ),
    dividerTheme: DividerThemeData(color: c.line, space: 1),
    listTileTheme: ListTileThemeData(iconColor: c.brand),
  );
}
