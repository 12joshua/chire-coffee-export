// Built-in gallery photos. Shared by the public site and the admin page.
// Each row: [thumb, large, width, height, caption, category, poster(video only)]
(function () {
  var GM = "assets/media/gallery/", GI = "assets/img/";
  window.CHIRE_GALLERY = [
    // [thumb, large, w, h, caption, category]
    [GM + "g06-sm.webp", GM + "g06-lg.webp", 640, 480, "Picking by hand", "harvest"],
    ["video", "assets/media/video/process.mp4", 540, 960, "Natural processing — on film", "film", "assets/media/video/process-poster.webp"],
    [GM + "g02-sm.webp", GM + "g02-lg.webp", 480, 640, "Freshly picked cherries", "harvest"],
    [GM + "g12-sm.webp", GM + "g12-lg.webp", 640, 360, "Raised drying beds", "process"],
    [GM + "g19-sm.webp", GM + "g19-lg.webp", 360, 640, "A basket from the farm", "harvest"],
    [GI + "farmers-harvest-graded-sm.webp", GI + "farmers-harvest-graded-lg.webp", 520, 693, "The harvest", "harvest"],
    [GM + "g03-sm.webp", GM + "g03-lg.webp", 640, 480, "Cherries under the net", "process"],
    [GM + "g01-sm.webp", GM + "g01-lg.webp", 360, 640, "At the drying beds", "process"],
    [GM + "g05-sm.webp", GM + "g05-lg.webp", 640, 480, "Bringing in the harvest", "harvest"],
    [GI + "cherries-drying-sm.webp", GI + "cherries-drying-lg.webp", 520, 693, "Cherries drying", "process"],
    [GM + "g15-sm.webp", GM + "g15-lg.webp", 640, 360, "Sorting the cherries", "process"],
    [GM + "g16-sm.webp", GM + "g16-lg.webp", 360, 640, "Fermentation tanks", "process"],
    [GM + "g04-sm.webp", GM + "g04-lg.webp", 480, 640, "A basket of ripe cherries", "harvest"],
    [GI + "hand-sorting-sm.webp", GI + "hand-sorting-lg.webp", 720, 406, "Hand sorting", "process"],
    [GM + "g08-sm.webp", GM + "g08-lg.webp", 480, 640, "Shade-net drying", "process"],
    [GM + "g07-sm.webp", GM + "g07-lg.webp", 640, 480, "Picking together", "harvest"],
    [GI + "raised-beds-shade-sm.webp", GI + "raised-beds-shade-lg.webp", 520, 693, "Shade drying", "process"],
    [GM + "g13-sm.webp", GM + "g13-lg.webp", 640, 360, "Red cherries on the beds", "process"],
    [GM + "g10-sm.webp", GM + "g10-lg.webp", 480, 640, "Turning by hand", "process"],
    [GM + "g17-sm.webp", GM + "g17-lg.webp", 360, 640, "Drying under shade nets", "process"],
    [GI + "hand-picking-graded-sm.webp", GI + "hand-picking-graded-lg.webp", 720, 540, "Selective picking", "harvest"],
    [GM + "g09-sm.webp", GM + "g09-lg.webp", 480, 640, "Slow natural drying", "process"],
    [GI + "drying-station-sm.webp", GI + "drying-station-lg.webp", 720, 406, "The drying station", "process"],
    [GM + "g11-sm.webp", GM + "g11-lg.webp", 480, 640, "Tending the beds", "process"],
    [GI + "beds-workers-sm.webp", GI + "beds-workers-lg.webp", 520, 693, "Turning the beds", "process"],
    [GM + "g14-sm.webp", GM + "g14-lg.webp", 640, 360, "Rows of raised beds", "process"],
    [GM + "g18-sm.webp", GM + "g18-lg.webp", 360, 640, "Even, slow drying", "process"],
    [GI + "drying-beds-sky-sm.webp", GI + "drying-beds-sky-lg.webp", 520, 693, "Under open skies", "process"],
    [GI + "beds-rows-sm.webp", GI + "beds-rows-lg.webp", 520, 693, "Beds in rows", "process"],
    [GI + "drying-beds-forest-sm.webp", GI + "drying-beds-forest-lg.webp", 720, 406, "Drying by the forest", "process"]
  ];
})();
