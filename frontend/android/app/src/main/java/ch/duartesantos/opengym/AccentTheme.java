package ch.duartesantos.opengym;

import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;

/**
 * The text selection handles, the native caret and the highlight in a native text field are drawn
 * by Android from the activity theme (colorAccent / colorControlActivated), where the page's CSS
 * cannot reach (#980). The page passes its theme's accent here (lib/system-bars.js, App.jsx);
 * it is kept in the preferences and laid over the theme as one of five overlays (styles.xml,
 * Accent.*), now and at every start. Nothing saved yet (a new install, before the page has said)
 * is Super Contrast's volt, the default theme's accent. Any other colour takes the theme whose
 * accent is closest to it: a theme is fixed in resources, and the selection highlight drawn by
 * the page itself is the exact colour anyway.
 */
final class AccentTheme {
    private AccentTheme() {}

    static final String PREFS = "opengym_accent";
    static final String KEY = "accent";

    // The five fixed themes (lib/themes.js), in that order: their accent colours.
    static final String[] NAMES = { "super", "fiery", "summer", "olive", "sage" };
    static final int[] COLORS = { 0xFFD400, 0xC1121F, 0xFFB703, 0xDCA15D, 0x495758 };

    /** The preset index for a preset key or a '#rrggbb' colour, or -1 for anything else. */
    static int presetFor(String accent) {
        if (accent == null) return -1;
        String a = accent.trim().toLowerCase();
        for (int i = 0; i < NAMES.length; i++) if (NAMES[i].equals(a)) return i;
        if (!a.matches("#[0-9a-f]{6}")) return -1;
        int c = Integer.parseInt(a.substring(1), 16);
        int best = -1;
        long bestD = Long.MAX_VALUE;
        for (int i = 0; i < COLORS.length; i++) {
            long dr = ((c >> 16) & 255) - ((COLORS[i] >> 16) & 255);
            long dg = ((c >> 8) & 255) - ((COLORS[i] >> 8) & 255);
            long db = (c & 255) - (COLORS[i] & 255);
            // Weighted like the eye: green counts most, blue least.
            long d = 3 * dr * dr + 4 * dg * dg + 2 * db * db;
            if (d < bestD) { bestD = d; best = i; }
        }
        return best;
    }

    private static int styleRes(int preset) {
        switch (preset) {
            case 1: return R.style.Accent_Fiery;
            case 2: return R.style.Accent_Summer;
            case 3: return R.style.Accent_Olive;
            case 4: return R.style.Accent_Sage;
            default: return R.style.Accent_Super;
        }
    }

    static void save(Context ctx, String accent) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, accent).apply();
    }

    /** Lays the saved accent over the activity's theme; nothing saved yet takes Super's volt. */
    static void apply(Activity activity) {
        if (activity == null) return;
        SharedPreferences p = activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        int preset = presetFor(p.getString(KEY, null));
        if (preset < 0) preset = 0;
        activity.getTheme().applyStyle(styleRes(preset), true);
    }
}
