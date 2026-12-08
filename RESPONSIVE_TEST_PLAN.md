# Responsive and high-DPI acceptance

Dedicated static routes: /, /about/, /research/, /publications/, /blogs/, /projects/, /shevoz/, /learning-hub/, /cv/, /contact/. Published blog entries have individual routes. CMS paths remain unchanged.

Check widths 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560, 3840 CSS pixels. Verify no horizontal overflow; navigation open/close, keyboard access, route reloads, images and PDF links, page titles, reduced motion, no WebGL fallback, and DPR 1/2/3. Canvas DPR capped intentionally for GPU cost. Raster uploads must have sufficient native resolution; CSS cannot restore missing detail. Test portrait and landscape, Safari/iOS, Chrome/Android, desktop Chrome/Firefox/Edge/Safari. Build success alone does not prove visual compatibility.
