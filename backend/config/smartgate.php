<?php

return [

    'mock' => [
        'url' => env(
            'SMART_GATE_MOCK_URL',
            'http://backend:8000/api/mock'
        ),

        'secret' => env(
            'SMART_GATE_MOCK_SECRET'
        ),

        'coarri_fail_first' => (int) env(
            'SMART_GATE_COARRI_FAIL_FIRST',
            2
        ),
    ],

    'camera' => [
        'name' => env(
            'SMART_GATE_CAMERA_NAME',
            'GATE-IN-CAM-01'
        ),
    ],

];
