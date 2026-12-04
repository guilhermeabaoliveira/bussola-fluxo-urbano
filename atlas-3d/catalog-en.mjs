// The Portuguese catalog remains the source for the measurements, costs and links.
const dimensionalStatus = 'The bench model uses a 1:1 geometric scale. Dimensions in mm describe the proposal or model. They are not measurements of the kit or a scale representation of a real street.';
const sharedCost = 'Shared cost or price pending. See the overall allocation and do not add this cost per part.';
const coverCost = 'Shared MDF cost. The covers require a new cutting layout. The previous estimate is not a final total.';
const additionalBuild = 'Additional fabrication';

function sensor(route, trigger, echo) {
  return {
    title: `HC-SR04 · 4 pins · Route ${route}`,
    dimensionsMm: {moduleDimensionsStatus: 'Representative approximation. Measure the module received.'},
    modelDimensionsMm: {note: 'The selected assembly includes the support and foot. The HC-SR04 dimensions are reference values, not measurements of the kit.'},
    material: 'PCB and two transducers',
    function: 'Measure the lateral distance to the target or backstop. The sensor does not identify people or movement direction.',
    kit: 'One of the three units is supplied. Two are additional purchases. The kit unit has not been assigned to a route.',
    assemblyNotes: `TRIG ${trigger}, ECHO ${echo}; 5 V VCC from the UNO and common GND. Mount above the floor, behind the sensing face. Trigger sequentially and test for reflections and crosstalk.`,
    necessity: 'Detects when a target enters and leaves this route based on distance, without touching the floor.',
    verification: 'The model was identified in photos of the component tested on 18 November 2026. The group reported one working unit. Testing all three together remains pending. Check the board revision and dimensions on the purchased unit.'
  };
}

function target(route) {
  return {
    title: `Moving target · Route ${route}`,
    material: '3 mm MDF with a handle and rounded corners',
    function: 'Represent one pedestrian passage in the demonstration. It is not a validated scale model of a person.',
    kit: additionalBuild,
    assemblyNotes: 'Slide the target while holding its face and height steady. Lift it by 80 mm after crossing, return with its bottom edge at Z = 110 mm, then lower it at the starting position. The raised return does not count as a new passage. Start with a 9 cm entry threshold and a 12 cm exit threshold, then verify both on the bench.',
    reservationEnvelope: {note: 'The return path is raised by 80 mm. The handle does not change the height of the acoustic target panel.'},
    necessity: 'Allows repeatable passages for demonstrating the count. It is a manually moved MDF panel.'
  };
}

function backstop(route) {
  return {
    title: `Reference backstop · Route ${route}`,
    material: '3 mm MDF',
    function: 'Provide a clear-path reference distance of 14 cm.',
    kit: additionalBuild,
    assemblyNotes: 'The backstop does not guarantee sound blocking, isolation between routes or a valid echo. Install and test each cell. Do not treat a missing echo as a clear path. Decide how to support the panel before fabrication: the current model leaves a 17 mm gap between the panel and its foot.',
    modelDimensionsMm: {note: 'Thickness is along the X axis. The front panel measures 100 × 80 mm.'},
    necessity: 'Provides a clear-path reference distance. Acoustic isolation between routes must be checked separately.'
  };
}

function cover(component) {
  return {
    title: `Electronics compartment · ${component}`,
    material: 'Nominal 3 mm MDF with a black finish',
    function: `Cover and organize the ${component} for presentation, with a removable lid for access. The compartment performs no sensing and carries no sealing certification.`,
    kit: 'Additional fabrication. The kit does not include a ready-made compartment.',
    assemblyNotes: 'The proposed compartment has an open back. Leave room for cable exits and maintenance. Recheck the cutting layout and fit using the module received. This is not a certified enclosure for mains power.',
    modelDimensionsMm: {note: 'Overall height includes half the lid thickness at the specified coordinate. Measure the fit before cutting.'},
    necessity: 'Covers the electronics for presentation while leaving them accessible for inspection and maintenance.',
    additionalCost: {confidence: coverCost}
  };
}

const items = {
  base: {
    title: 'Base and reinforcements',
    material: 'Nominal 3 mm MDF. Feet to be confirmed.',
    function: 'Support the modules and keep the footprint within 600 × 400 mm.',
    kit: 'Outside the kit',
    assemblyNotes: 'Measure the board thickness. Reserve the complete base and an extra sheet. Final sheet count and cutting layout are pending. Determine the reinforcements and feet through testing. The technical compartments are separate parts in the Atlas. Their sheet quantities and cutting costs are still open.',
    reservationEnvelope: {note: 'Maximum assembly footprint. Feet and reinforcements are measured separately.'},
    necessity: 'Keeps the three routes and modules in place on the same 600 × 400 mm bench.'
  },
  totem: {
    title: 'Vertical totem',
    material: 'MDF housing with a black finish and fixed dial',
    function: 'Indicate a route with a moving pointer.',
    kit: additionalBuild,
    assemblyNotes: 'Mount the servo on its own adjustable bracket behind the face. The front opening must let the horn seat fully on the original shaft, leave the screw accessible and allow free rotation. Do not assume the shaft will pass through the MDF.',
    necessity: 'Turns the electronic decision into a visible direction for people arriving at the junction.'
  },
  sensor_A: sensor('A', 'D2', 'D3'),
  alvo_A: target('A'),
  anteparo_A: backstop('A'),
  sensor_B: sensor('B', 'D4', 'D5'),
  alvo_B: target('B'),
  anteparo_B: backstop('B'),
  sensor_C: sensor('C', 'D6', 'D7'),
  alvo_C: target('C'),
  anteparo_C: backstop('C'),
  arduino: {
    title: 'Arduino UNO',
    material: 'Electronics board from the kit',
    function: 'Process states, count entries in 10-second windows and control the servo.',
    kit: 'One UNO was reported in the kit and identified in the photos from 21 October.',
    assemblyNotes: 'Use USB for the board and Serial Monitor. The servo uses a separate positive supply and common GND. Dimensions are approximate. Measure the actual mounting holes and connectors.',
    modelDimensionsMm: {note: 'The board and connectors are illustrative. Use the actual board as the template.'},
    reservationEnvelope: {note: 'Clearance for layout purposes, not a PCB measurement.'},
    necessity: 'Counts passages by route and compares counts over one shared window without identifying people.'
  },
  protoboard: {
    title: 'Breadboard and power rails',
    dimensionsMm: {status: 'Measure the actual 830-point breadboard. The reserved space is not a catalog dimension.'},
    material: '830-point breadboard from the kit',
    function: 'Distribute 5 V and common GND to the sensors.',
    kit: 'One unit documented',
    assemblyNotes: 'Check for breaks in the power rails and verify continuity. Keep the servo supply positive separate from the UNO positive. Verify the actual fit.',
    necessity: 'Distributes power during prototyping without requiring a custom circuit board.'
  },
  cabos: {
    title: 'Cable harnesses and connections',
    material: '4-conductor 26 AWG cable, connectors and jumper wires',
    function: 'Connect the signal pins and power rails along organized routes under the base.',
    kit: 'Jumper wires were reported in the kit. Count and measure them to establish the usable length. The photographed label says 20, while the earlier inventory reported 40.',
    assemblyNotes: 'Each HC-SR04 harness has VCC, TRIG, ECHO and GND. The 3D view identifies both ends. Select a circuit, then a connection to trace it. The cables run under the base and return through dedicated openings. Final length, terminals and strain relief depend on the physical assembly.',
    necessity: 'Carry signals and power between modules in different locations.'
  },
  fonte: {
    title: 'External servo power supply',
    dimensionsMm: {connector: 'P4. Confirm the diameter and polarity.'},
    material: 'External regulated 5 V power supply and terminal-block adapter',
    function: 'Power the servo separately.',
    kit: 'Availability in the kit or lab is unconfirmed',
    assemblyNotes: 'Reference rating: 5 V and 5 A. The 5 A rating is the supply capacity, not the current drawn. Power the UNO by USB. Use common GND and separate positive supplies. Keep mains power outside the housing. Do not apply 5 V to the UNO barrel jack.',
    modelDimensionsMm: {note: 'Illustrative power supply envelope. Verify the actual shape, dimensions and cable.'},
    necessity: 'Supplies the servo separately while sharing ground with the UNO.'
  },
  ponteiro: {
    title: 'Lightweight pointer and servo horn',
    material: 'Lightweight card or acetate on the original servo horn',
    function: 'Indicate A at 40°, B at 90°, C at 140° and neutral at 15°. These angles are servo commands, not geographic bearings.',
    kit: 'Check for the original horn and screw. Lightweight stock is unconfirmed.',
    assemblyNotes: 'Do not cut splines into MDF, glue on a shaft extension or use a generic screw. Keep the horn hub and screw accessible. Test for friction and adjust the opening or support as needed.',
    necessity: 'Shows the route selected by the algorithm. The pointer itself does not measure flow.'
  },
  servo: {
    title: 'SG90 micro servo',
    dimensionsMm: {status: 'Check the dimensions, markings and horn of the actual unit. The model shows its intended orientation.'},
    material: 'Servo and original horn',
    function: 'Move the pointer. The dial and housing remain fixed.',
    kit: 'One SG90 documented',
    assemblyNotes: 'Signal on D9, a compatible regulated external positive supply and common GND. Verify the unit voltage and travel. Fit the horn at 90° with the pointer facing up and do not force the end stops.',
    modelDimensionsMm: {axisConvention: 'X is width, Y is depth and Z is height. The servo shaft is horizontal.'},
    reservationEnvelope: {note: 'Adjust the clearance to the measured module, horn and front opening. The earlier 24 × 23 × 29 mm envelope is not a verified physical measurement.'},
    necessity: 'Converts the Arduino angle command into pointer movement.'
  },
  carenagem_uno: cover('Arduino UNO'),
  carenagem_protoboard: cover('breadboard'),
  carenagem_fonte: cover('power supply')
};

const costAllocations = {
  mdf_shared: {
    description: 'Two sheets for the full assembly. The quantity is provisional until the cutting layout is final.',
    confidence: 'Indexed price. Recheck availability.'
  },
  hc_shared: {
    description: 'One of the three HC-SR04 sensors is in the kit and two are additional purchases. The kit sensor has not been assigned to a route.',
    confidence: 'Retail reference. Reconfirm before buying.'
  },
  cables_shared: {
    description: 'One shared purchase: 3 m of cable for R$ 13.50 and a pack of 40 jumper wires for R$ 11.90. Terminals and servo wiring still need quotes.',
    confidence: 'Product prices are listed. Assembly and termination costs are pending.'
  },
  power_shared: {
    description: 'Power supply at R$ 49.90 plus a R$ 3.90 adapter, in the recommended scenario only.',
    confidence: 'Category price. Verify fit and polarity.'
  },
  fixation_shared: {
    description: 'One R$ 20.00 roll of tape in the recommended scenario. Other fasteners, glue and pointer material are pending.',
    confidence: 'Reference price. Verify compatibility and actual quantity.'
  },
  kit_existing: {
    description: 'Incremental cost for documented items already supplied. This is not their market value.',
    confidence: 'Inventory reported by the group. Photos help identify the UNO, breadboard and jumper wires. Electrical testing is outside this inventory.'
  }
};

const budgetLines = [
  ['Arduino UNO', 'One board is listed in the kit and identified in the photos. Incremental cost is zero.'],
  ['SG90', 'Listed in the inventory. Check for the original horn and screw.'],
  ['Existing HC-SR04', 'One sensor is in the kit. Buying two brings the total to three.'],
  ['830-point breadboard and male-to-male jumper wires', 'The breadboard and jumper wires are visible. The earlier inventory said 40 wires, and the photographed label says 20. Verify count and reach.'],
  ['Additional HC-SR04', 'MakerHero regular price, excluding Pix discounts.'],
  ['Unfinished 3 mm MDF, 60 × 40 cm', 'MKT DESIGN. One complete base and one provisional extra sheet. Cutting layout pending. Price indexed the previous month.'],
  ['20 cm male-to-female jumper wires', 'Full pack. Check extensions and connectors. Listed price before checkout.'],
  ['Regulated 5 V, 5 A P4 power supply', 'Separate servo supply, UNO powered by USB and common GND. Price listed in the RoboCore /power-supply category.'],
  ['Female P4 to terminal-block adapter', 'Confirm the power supply connector diameter and polarity. Price from the /conector category.'],
  ['Thin double-sided tape', 'For light-duty mounting or attaching the pointer to the horn. The motor still needs screws. Test adhesion.'],
  ['Lightweight card or acetate, glue, wires, fasteners and feet', 'Reuse if available. Allow for purchase if needed. Target pointer mass is under 2 g.'],
  ['SG90 horn, center screw and tab screws', 'Check what was supplied. No compatible quote yet. Verify the actual thread.'],
  ['Additional sheets and extensions', 'Quantity depends on the cutting layout, reinforcement and cable runs. Each extra sheet in the reference adds R$ 7.99 before shipping.'],
  ['Shipping by seller', 'No checkout or postal-code estimate. Verify discounts and shipping charges.'],
  ['Laser cutting and test piece', 'Access to the school machine and its kerf are unconfirmed. A 600 × 400 mm footprint does not determine the required number of sheets.'],
  ['Unshielded 4-conductor 26 AWG cable', 'Three sensor harnesses up to 0.70 m each, with allowance. Terminations are separate. This is a partial purchase estimate.'],
  ['Cable terminations: female HC connectors, male UNO connectors and splices', 'Prefer a lab-crimped harness with strain relief. Terminals, tooling and service are unquoted. Do not connect bare wire to the pins or chain three loose jumpers.']
];

export const englishCatalog = {
  status: 'Proposed bench dimensions. Physical testing, fit checks and cutting remain pending.',
  kitEvidenceNote: 'The kit inventory remains as reported by the group. The photos support identification. Jumper wire dimensions and individual counts have not been verified.',
  sensorConfirmation: {testEvidence: 'The user reported that one unit worked. No measurement series was attached.'},
  items: Object.fromEntries(Object.entries(items).map(([id, item]) => [id, {
    dimensionalStatus,
    additionalCost: {confidence: sharedCost},
    ...item
  }])),
  costAllocations,
  budget: {
    minimumConditions: 'The lab or group supplies a suitable power source, connections and mounting hardware. This is still unconfirmed.',
    exclusions: [
      'Shipping',
      'Cutting and test piece',
      'Harness termination and crimping',
      'Suitable servo power wiring and connection',
      'Fasteners, screws, glue, feet and lightweight materials that are unavailable',
      'Extra sheets if required by the cutting layout',
      'Removable technical compartments and visual finish. Recalculate MDF and cutting quantities.'
    ],
    note: 'Add the budget lines for the chosen scenario. Costs already in a shared allocation are counted once. The amounts are subtotals, and the final overall cost is open.',
    lineItems: budgetLines.map(([title, notes], index) => ({id: `budget_${index}`, title, notes}))
  }
};
