"""
GTSRB (German Traffic Sign Recognition Benchmark) 43-class metadata.
Maps class IDs (0-42) to human-readable labels, categories, and driver meanings.
"""

GTSRB_CLASSES = {
    0: {
        "label": "Speed limit (20km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 20 km/h. Typically enforced in school zones or narrow residential lanes.",
    },
    1: {
        "label": "Speed limit (30km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 30 km/h. Slow down and watch for pedestrians and cyclists.",
    },
    2: {
        "label": "Speed limit (50km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 50 km/h. Standard urban arterial speed limit.",
    },
    3: {
        "label": "Speed limit (60km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 60 km/h. Maintain safe following distance.",
    },
    4: {
        "label": "Speed limit (70km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 70 km/h. Permitted on multi-lane suburban roads.",
    },
    5: {
        "label": "Speed limit (80km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 80 km/h. Stay in lane unless overtaking safely.",
    },
    6: {
        "label": "End of speed limit (80km/h)",
        "category": "End of Restriction",
        "meaning": "The 80 km/h speed restriction has ended. Standard road speed rules now apply.",
    },
    7: {
        "label": "Speed limit (100km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 100 km/h. Highway speed limit in effect.",
    },
    8: {
        "label": "Speed limit (120km/h)",
        "category": "Regulatory Sign",
        "meaning": "Maximum legal driving speed is 120 km/h. Expressway high-speed zone.",
    },
    9: {
        "label": "No passing",
        "category": "Regulatory Sign",
        "meaning": "Overtaking other motor vehicles is prohibited until the restriction ends.",
    },
    10: {
        "label": "No passing for vehicles over 3.5t",
        "category": "Regulatory Sign",
        "meaning": "Heavy goods vehicles exceeding 3.5 metric tons may not overtake.",
    },
    11: {
        "label": "Right-of-way at the next intersection",
        "category": "Priority Sign",
        "meaning": "You have priority at the upcoming intersection; cross traffic must yield.",
    },
    12: {
        "label": "Priority road",
        "category": "Priority Sign",
        "meaning": "You are driving on a priority road with right-of-way at all intersections ahead.",
    },
    13: {
        "label": "Yield",
        "category": "Priority Sign",
        "meaning": "Slow down and give way to traffic on the intersecting road before proceeding.",
    },
    14: {
        "label": "Stop",
        "category": "Regulatory Sign",
        "meaning": "Come to a complete halt at the stop line and yield before entering the junction.",
    },
    15: {
        "label": "No vehicles",
        "category": "Regulatory Sign",
        "meaning": "Entry is prohibited for all vehicles in both directions.",
    },
    16: {
        "label": "Vehicles over 3.5t prohibited",
        "category": "Regulatory Sign",
        "meaning": "Vehicles with a gross weight over 3.5 metric tons are not permitted.",
    },
    17: {
        "label": "No entry",
        "category": "Regulatory Sign",
        "meaning": "Do not enter this roadway; traffic flows exclusively in the opposite direction.",
    },
    18: {
        "label": "General caution",
        "category": "Warning Sign",
        "meaning": "Unspecified hazard ahead. Reduce speed and exercise heightened vigilance.",
    },
    19: {
        "label": "Dangerous curve to the left",
        "category": "Warning Sign",
        "meaning": "Sharp left-hand bend ahead. Reduce speed before entering the curve.",
    },
    20: {
        "label": "Dangerous curve to the right",
        "category": "Warning Sign",
        "meaning": "Sharp right-hand bend ahead. Reduce speed before entering the curve.",
    },
    21: {
        "label": "Double curve",
        "category": "Warning Sign",
        "meaning": "Series of sharp S-bends ahead. Maintain lane discipline and moderate speed.",
    },
    22: {
        "label": "Bumpy road",
        "category": "Warning Sign",
        "meaning": "Uneven road surface or speed humps ahead. Slow down to protect suspension.",
    },
    23: {
        "label": "Slippery road",
        "category": "Warning Sign",
        "meaning": "Road surface may be slick due to rain, oil, or ice. Avoid sudden braking.",
    },
    24: {
        "label": "Road narrows on the right",
        "category": "Warning Sign",
        "meaning": "Right lane or shoulder narrows ahead. Prepare to merge smoothly.",
    },
    25: {
        "label": "Road work",
        "category": "Warning Sign",
        "meaning": "Active construction or maintenance zone ahead. Watch for workers and lane shifts.",
    },
    26: {
        "label": "Traffic signals",
        "category": "Warning Sign",
        "meaning": "Traffic light intersection ahead. Be prepared to stop on amber or red.",
    },
    27: {
        "label": "Pedestrians",
        "category": "Warning Sign",
        "meaning": "Pedestrian crossing or heavy foot traffic area ahead. Yield to walkers.",
    },
    28: {
        "label": "Children crossing",
        "category": "Warning Sign",
        "meaning": "School or playground zone ahead. Expect children near the roadway.",
    },
    29: {
        "label": "Bicycles crossing",
        "category": "Warning Sign",
        "meaning": "Cyclist crossing or shared bike lane ahead. Check blind spots carefully.",
    },
    30: {
        "label": "Beware of ice/snow",
        "category": "Warning Sign",
        "meaning": "Freezing conditions possible ahead. Increase braking distance significantly.",
    },
    31: {
        "label": "Wild animals crossing",
        "category": "Warning Sign",
        "meaning": "Unfenced wildlife corridor ahead. Stay alert, especially at dawn and dusk.",
    },
    32: {
        "label": "End of all speed and passing limits",
        "category": "End of Restriction",
        "meaning": "All previous temporary speed and overtaking restrictions are lifted.",
    },
    33: {
        "label": "Turn right ahead",
        "category": "Mandatory Sign",
        "meaning": "Mandatory direction: all traffic must turn right at the upcoming junction.",
    },
    34: {
        "label": "Turn left ahead",
        "category": "Mandatory Sign",
        "meaning": "Mandatory direction: all traffic must turn left at the upcoming junction.",
    },
    35: {
        "label": "Ahead only",
        "category": "Mandatory Sign",
        "meaning": "Proceed straight ahead only. Turning left or right is prohibited.",
    },
    36: {
        "label": "Go straight or right",
        "category": "Mandatory Sign",
        "meaning": "Traffic may proceed straight ahead or turn right only.",
    },
    37: {
        "label": "Go straight or left",
        "category": "Mandatory Sign",
        "meaning": "Traffic may proceed straight ahead or turn left only.",
    },
    38: {
        "label": "Keep right",
        "category": "Mandatory Sign",
        "meaning": "Pass obstacles or traffic islands on the right-hand side.",
    },
    39: {
        "label": "Keep left",
        "category": "Mandatory Sign",
        "meaning": "Pass obstacles or traffic islands on the left-hand side.",
    },
    40: {
        "label": "Roundabout mandatory",
        "category": "Mandatory Sign",
        "meaning": "Mandatory roundabout ahead. Yield to circulating traffic and follow flow.",
    },
    41: {
        "label": "End of no passing",
        "category": "End of Restriction",
        "meaning": "Overtaking restriction has ended; passing is permitted where safe.",
    },
    42: {
        "label": "End of no passing by vehicles over 3.5t",
        "category": "End of Restriction",
        "meaning": "Heavy vehicle overtaking restriction has ended.",
    },
}
