// Coordinates are measured on a normalized 300 × 300 view of each CAD
// export. Each row describes the front face, the cutout around the insert,
// then (where present) the narrower upper face and the wood niche.
const straight = {
  brez: [[58,186,9,2,277.5,290.5], [74.75,168.25,170,174,221.25,228]],
  desno: [[37,165.5,9,3,279,292.5], [53.25,147,171,175,222,229]],
  levo: [[101,235,7,1,286.5,300], [118,216,175,179,228,235]],
  spodaj: [[62,187,0,0,280.5,294.5], [77.75,168.75,162,166,215.5,222], null, [78,168.75,242.5,250.25]],
};
// These CAD exports are shifted relative to the versions without grilles.
const ventedStraight = {
  desno: [[37,165.5,9,3,278,291.5], [53.25,147,171,175,221.75,228.5]],
  levo: [[101,235,7,0,285,299.25], [118,216,173.5,177.75,226.75,233.75]],
};
const corner = {
  brez: [[68,186,6,1,275,287], [85,186,167.5,171.75,221,226]],
  desno: [[62,168,11,5,265,275], [77,168,162,166,211,217]],
  levo: [[104,200,6,2,269,280], [118,200,163.5,167.5,211,216]],
};
const ledge = {
  brez: [[58,186,14,8,277,290], straight.brez[1], [68,193,102,105]],
  desno: [[57,182,9,3,267,280], [72.75,164.75,162.5,166,212.25,219], [66,189,96,99]],
  levo: [[94,208,23,20,272.5,283], [109,192.5,172,175.25,219.25,225], [102,214,108,112]],
  spodaj: [[61,193,20,15,278.5,290.5], [78,174.75,164,168,208,214], [71,200,114,117], [77,176.5,237.5,245]],
};
const cornerLedge = {
  brez: [[68,186,11,7,275,287], corner.brez[1], [78,193,100,103]],
  desno: [[42,160,12,7,276,288], [59,160,168,172.5,221.5,229], [53,168,101,104]],
  levo: [[87,204,12,7,276,288], [104,204,168.25,172.25,222,228], [98,211,101,104]],
  spodaj: [[68,186,11,7,275,287], corner.brez[1], [78,193,100,103], [85,169,236,242]],
};
const three = {
  brez: [[77,181,6,1,275,287], [77,181,166,170,221,227]],
  desno: [[50,150,9,4,279,290], [50,150,169,173,222,228]],
  levo: [[141,233,12,5,275,285], [141,233,168,173,222,228]],
};

export function facade({ type, shape, wood, vents }) {
  const withShelf = shape === "polica";
  if (type === "vogalni") {
    if (withShelf && wood === "desno" && vents === "vidni") {
      return [[42,160,12,7,277,289], [59,160,169,173.25,222,229.5], [53,168,101.5,105]];
    }
    return (withShelf ? cornerLedge : corner)[wood];
  }
  if (type === "tristranski") {
    if (vents === "vidni") return three[wood];
    if (wood === "brez") return [[75,179,0,0,281,293], [75,179,166,170,222,229]];
    if (wood === "desno") return [[53,150,0,0,277,287], [53,150,165,169,218,224]];
    return [[135,225,12,5,276,287], [135,225,168,172,221,228]];
  }
  if (!withShelf) {
    if (vents === "vidni" && ventedStraight[wood]) return ventedStraight[wood];
    return straight[wood];
  }
  if (wood === "desno" && vents === "vidni") {
    return [[66,182,24,22,272.5,283.5], [80.75,166,173,176.5,221,227], [74,188,109,113]];
  }
  return ledge[wood];
}

// Back edge of the right side, in the same 300 × 300 view as the front.
// The last two values bound the glass at the back edge of a wraparound insert.
// With a bench on the right, the side ends at the bench top.
const sideEdges = {
  ravni: {
    osnovna: {
      brez: [200.5, 8, 267],
      desno: [179.25, 9, 212],
      levo: [248.5, 4, 276],
      spodaj: [201.25, 0, 271],
    },
    polica: {
      brez: [200.75, 11, 268],
      desno: [196.5, 6, 206],
      levo: [220.25, 24, 261],
      spodaj: [207.5, 17, 270],
    },
  },
  vogalni: {
    osnovna: {
      brez: [201.75, 8, 264, 162, 213],
      desno: [182.5, 12, 201, 158, 207],
      levo: [214.5, 8, 260, 159, 208],
    },
    polica: {
      brez: [201.75, 10, 264, 162, 213],
      desno: [176.25, 11, 210, 163.5, 214],
      levo: [219, 11, 268, 163, 214],
      spodaj: [201.75, 10, 264, 162, 213],
    },
  },
  tristranski: {
    osnovna: {
      brez: [197.25, 8, 264, 162, 212],
      desno: [166, 11, 211, 164, 216],
      levo: [244, 15, 269, 166, 220],
    },
  },
};

// A few exports have a different camera position from their counterparts.
function sideEdge({ type, shape, wood, vents }) {
  if (type === "tristranski" && vents === "skriti") {
    if (wood === "brez") return [197.75, 0, 271, 162, 215];
    if (wood === "desno") return [166.5, 6, 207, 160, 212];
    return [235.25, 15, 270, 166, 220];
  }
  if (type === "ravni" && shape === "polica" && wood === "desno" && vents === "vidni") {
    return [194.25, 25, 213];
  }
  if (type === "vogalni" && shape === "osnovna" && wood === "levo" && vents === "vidni") {
    return [215.5, 8, 259, 159, 208];
  }
  return sideEdges[type][shape][wood];
}

export function sidePanels(config) {
  const [face, opening, shelf] = facade(config);
  const [back, top, bottom, glassTop, glassBottom] = sideEdge(config);
  const right = face[1];
  const panels = [];
  if (shelf) {
    panels.push([shelf[1], back, face[3], top, shelf[2], shelf[2]]);
  }
  const start = shelf?.[2] ?? face[3];
  const rearStart = shelf?.[2] ?? top;
  if (config.type === "ravni") {
    const bench = config.wood === "desno";
    // Let the mask meet the dark seat edge even where it slopes into the side.
    panels.push([right, back, start, rearStart, bench ? bottom + 17 : face[5], bench ? bottom + 1 : bottom]);
  } else {
    panels.push([right, back, start, rearStart, opening[3], glassTop]);
    if (config.wood !== "desno") {
      panels.push([right, back, opening[5], glassBottom, face[5], bottom]);
    }
  }
  return panels;
}

// Bench geometry for each export: outer edge [x, seat underside, floor],
// log opening [left, right, top left, top right], and optional rear edge.
const benches = {
  ravni: {
    osnovna: {
      levo: [[11,222,277], [20.5,95,237,243.5]],
      desno: [[273.25,239.5,300], [171,260.5,248,255.5], [274.5,218,277]],
    },
    polica: {
      levo: [[17.5,215.25,265.5], [23,94,225,230]],
      desno: [[279.25,228.5,290], [184,273.25,232,239.5], [283.5,216,268]],
    },
  },
  vogalni: {
    osnovna: {
      levo: [[14.75,210,259.5], [20.5,104,217.5,224]],
      desno: [[272.5,226.25,286], [173,261,230,237], [276.5,211.5,265]],
    },
    polica: {
      levo: [[0,213,268], [8,82,227.5,233]],
      desno: [[271,236.25,299], [167.5,259.5,244.5,252], [273.5,221,276]],
    },
  },
  tristranski: {
    osnovna: {
      levo: [[34.25,219.5,266.5], [43.5,121,227.75,234]],
      desno: [[259,233.5,299], [155,246,241.75,248.75], [264.25,217,270]],
    },
  },
};

const ventedBenches = {
  ravni: {
    osnovna: {
      levo: [[11,220.5,275], [19,95,235.5,242]],
      desno: [[273,238.75,300], [170.75,260.25,247.5,254.75], [274,217,278]],
    },
    polica: {
      levo: [[17,215.75,266], [22.5,94,225.5,230]],
      desno: [[270,234.25,291], [184,265,238.5,244.5], [272.25,222,269]],
    },
  },
  vogalni: {
    osnovna: {
      levo: [[14.75,209.75,259.5], [20.5,104,217,224]],
      desno: [[272.75,226,285.5], [173,261,229.75,237], [276.5,211.5,265]],
    },
    polica: {
      levo: [[0,212.5,267], [7.5,82,227,232.5]],
      desno: [[271,237,300], [167.5,259.5,245.5,252.5], [273.5,222,277]],
    },
  },
  tristranski: {
    osnovna: {
      levo: [[36.5,219.25,266], [46,126,227.25,233.25]],
      desno: [[256.25,237.75,300], [155.5,244,246,253], [259.5,222,277]],
    },
  },
};

export function benchPanels(config) {
  const { type, shape, wood, vents } = config;
  if (wood !== "levo" && wood !== "desno") return null;
  const variants = vents === "vidni" ? ventedBenches : benches;
  const [[x, top, floor], logs, rear] = variants[type][shape][wood];
  const [[left, right, , , bottom1, bottom2]] = facade(config);
  const slope = .07;
  if (!rear) {
    return { front: [x, left, top, top + (left - x) * slope, floor, bottom1], logs };
  }
  return {
    front: [right, x, top - (x - right) * slope, top, bottom2, floor],
    side: [x, rear[0], top, rear[1], floor, rear[2]],
    logs,
  };
}
