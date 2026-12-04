package ch.duartesantos.opengym;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNull;

import org.junit.Test;

public class AppIconsTest {
    @Test
    public void everyIdHasItsAlias() {
        assertEquals(AppIcons.IDS.length, AppIcons.ALIASES.length);
        assertEquals("IconSuper", AppIcons.aliasFor("super"));
        assertEquals("IconFiery", AppIcons.aliasFor("fiery"));
        assertEquals("IconSummer", AppIcons.aliasFor("summer"));
        assertEquals("IconOlive", AppIcons.aliasFor("olive"));
        assertEquals("IconSage", AppIcons.aliasFor("sage"));
        assertNull(AppIcons.aliasFor("nope"));
        assertNull(AppIcons.aliasFor(null));
    }

    @Test
    public void untouchedAliasesMeanSuper() {
        assertEquals("super", AppIcons.current(new boolean[AppIcons.ALIASES.length]));
    }

    @Test
    public void theAliasEnabledByHandIsTheIcon() {
        boolean[] on = new boolean[AppIcons.ALIASES.length];
        on[2] = true;
        assertEquals("summer", AppIcons.current(on));
        // Back to Super Contrast after a switch: IconSuper is enabled by hand, the rest disabled.
        on = new boolean[AppIcons.ALIASES.length];
        on[0] = true;
        assertEquals("super", AppIcons.current(on));
        // The last one, Blush Sage, counts too.
        on = new boolean[AppIcons.ALIASES.length];
        on[AppIcons.ALIASES.length - 1] = true;
        assertEquals("sage", AppIcons.current(on));
    }
}
