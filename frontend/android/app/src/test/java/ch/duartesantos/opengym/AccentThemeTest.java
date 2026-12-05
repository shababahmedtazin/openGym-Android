package ch.duartesantos.opengym;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class AccentThemeTest {
    @Test
    public void presetKeysMapToThemselves() {
        for (int i = 0; i < AccentTheme.NAMES.length; i++) assertEquals(i, AccentTheme.presetFor(AccentTheme.NAMES[i]));
    }

    @Test
    public void ownColourTakesTheClosestPreset() {
        assertEquals(4, AccentTheme.presetFor("#0066ff"));   // a blue: sage is the nearest of the five
        assertEquals(4, AccentTheme.presetFor("#22cc55"));   // a green: sage is the nearest of the five
        assertEquals(0, AccentTheme.presetFor("#B0F040"));   // a light lime: Super's volt
        assertEquals(0, AccentTheme.presetFor("#FFE000"));   // a yellow: Super's volt, case does not matter
    }

    @Test
    public void theSuperVoltComesFirst() {
        assertEquals("super", AccentTheme.NAMES[0]);
        assertEquals(0xffd400, AccentTheme.COLORS[0]);
        assertEquals("fiery", AccentTheme.NAMES[1]);
    }

    @Test
    public void widgetDarkensALightAccentOnWhiteOnly() {
        int brand = 0xFFA3E635, white = 0xFFFFFFFF, card = 0xFF1C1C1E;
        int onWhite = OpenGymWidgetProvider.readableOn(brand, white);
        assertTrue(OpenGymWidgetProvider.contrast(onWhite, white) >= 3.0);
        assertEquals(brand, OpenGymWidgetProvider.readableOn(brand, card));
        assertEquals(0xFF0A84FF, OpenGymWidgetProvider.readableOn(0xFF0A84FF, white));   // blue already reads
    }

    @Test
    public void anythingElseIsNoAccent() {
        assertEquals(-1, AccentTheme.presetFor(null));
        assertEquals(-1, AccentTheme.presetFor("#abc"));
        assertEquals(-1, AccentTheme.presetFor("url(x)"));
    }
}
