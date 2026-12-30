# AgriNethra Disease Advisory Engine


ADVISORIES = {

    "Early Blight": {
        "severity": "Moderate",

        "summary": (
            "Early Blight is a fungal disease that commonly affects "
            "tomato leaves and can spread to other parts of the plant."
        ),

        "what_to_do": [
            "Remove badly affected leaves from the plant.",
            "Keep infected plant material away from healthy plants.",
            "Avoid unnecessary overhead watering.",
            "Maintain good spacing and airflow between plants.",
            "Monitor nearby plants for new symptoms."
        ],

        "prevention": [
            "Keep the crop area clean and remove fallen infected leaves.",
            "Avoid keeping leaves wet for long periods.",
            "Provide adequate spacing between plants.",
            "Inspect plants regularly for early symptoms."
        ]
    },


    "Late Blight": {
        "severity": "High",

        "summary": (
            "Late Blight can spread rapidly under cool, humid and wet "
            "conditions and may cause serious crop damage."
        ),

        "what_to_do": [
            "Remove severely affected leaves and plant parts.",
            "Keep infected plant material away from healthy plants.",
            "Avoid overhead irrigation when possible.",
            "Improve airflow around plants.",
            "Monitor surrounding plants frequently for new symptoms."
        ],

        "prevention": [
            "Avoid prolonged leaf wetness.",
            "Maintain adequate spacing between plants.",
            "Remove infected crop debris.",
            "Monitor the crop more frequently during wet weather."
        ]
    },


    "Leaf Mold": {
        "severity": "Moderate",

        "summary": (
            "Leaf Mold commonly develops in humid conditions and can "
            "reduce the health and productivity of tomato plants."
        ),

        "what_to_do": [
            "Remove severely affected leaves.",
            "Improve ventilation around the plants.",
            "Avoid excessive moisture around the foliage.",
            "Avoid unnecessary overhead watering.",
            "Monitor other plants for similar symptoms."
        ],

        "prevention": [
            "Maintain good airflow between plants.",
            "Avoid prolonged leaf wetness.",
            "Keep the growing area clean.",
            "Regularly inspect the lower and older leaves."
        ]
    },


    "Septoria Leaf Spot": {
        "severity": "Moderate",

        "summary": (
            "Septoria Leaf Spot produces small spots on tomato leaves "
            "and can cause premature leaf loss."
        ),

        "what_to_do": [
            "Remove severely affected leaves.",
            "Collect fallen infected leaves from the crop area.",
            "Avoid overhead watering.",
            "Maintain good spacing and airflow.",
            "Inspect nearby plants for spreading symptoms."
        ],

        "prevention": [
            "Remove infected plant debris.",
            "Avoid prolonged moisture on leaves.",
            "Maintain adequate plant spacing.",
            "Inspect plants regularly."
        ]
    },


    "Healthy": {
        "severity": "Low",

        "summary": (
            "No major disease pattern was detected by the current "
            "AgriNethra model."
        ),

        "what_to_do": [
            "Continue regular crop monitoring.",
            "Maintain appropriate irrigation.",
            "Keep the crop area clean.",
            "Monitor plants for any new symptoms."
        ],

        "prevention": [
            "Inspect leaves regularly.",
            "Maintain good airflow around plants.",
            "Remove damaged or infected plant material promptly.",
            "Follow locally recommended crop management practices."
        ]
    }
}


def get_advisory(disease):

    # Return the advisory for the detected disease.
    # If the disease is unknown, return a safe generic message.

    return ADVISORIES.get(
        disease,
        {
            "severity": "Unknown",

            "summary": (
                "The detected condition does not have a configured "
                "advisory in AgriNethra."
            ),

            "what_to_do": [
                "Inspect the plant carefully.",
                "Take another clear image if the result seems incorrect.",
                "Consult a local agricultural expert for confirmation."
            ],

            "prevention": [
                "Continue regular crop monitoring.",
                "Keep the crop area clean."
            ]
        }
    )