<?php
$key = ftok(__FILE__, 'm');             // 🔑 Clave única para el semáforo
$mutex = sem_get($key, 1);             // 🔐 Semáforo con 1 permiso (mutex)

$buffer = [];
$maxSize = 5;                          // 📦 Capacidad limitada del búfer

function agregarPedido($pedido, &$buffer, $mutex, $maxSize) {
    sem_acquire($mutex);               // 🔒 Entra a sección crítica

    if (count($buffer) >= $maxSize) {
        echo "❌ Búfer lleno. El productor espera...\n";
    } else {
        echo "🛒 Productor agregando: $pedido\n";
        $buffer[] = $pedido;
    }

    sem_release($mutex);               // 🔓 Sale de sección crítica
}

function procesarPedido(&$buffer, $mutex) {
    sem_acquire($mutex);               // 🔒 Entra a sección crítica

    if (empty($buffer)) {
        echo "⚠️ No hay pedidos para procesar\n";
    } else {
        $pedido = array_shift($buffer);
        echo "🚚 Consumidor procesando: $pedido\n";
    }

    sem_release($mutex);               // 🔓 Sale de sección crítica
}

function verBuffer(&$buffer, $maxSize) {
    $cantidad = count($buffer);
    echo "📦 Búfer ($cantidad/$maxSize): [" . implode(", ", $buffer) . "]\n";
}

// 🧪 Simulación interactiva
while (true) {
    echo "\n1. Producir pedido\n2. Consumir pedido\n3. Ver búfer\n4. Salir\nOpción: ";
    $opcion = trim(fgets(STDIN));

    switch ($opcion) {
        case "1":
            echo "Ingrese el pedido (máx. 10 caracteres): ";
            $pedido = trim(fgets(STDIN));
            if (strlen($pedido) > 10) {
                echo "⚠️ El pedido es demasiado largo. Máximo permitido: 10 caracteres\n";
                break;
            }
            agregarPedido($pedido, $buffer, $mutex, $maxSize);
            break;

        case "2":
            procesarPedido($buffer, $mutex);
            break;

        case "3":
            verBuffer($buffer, $maxSize);
            break;

        case "4":
            echo "👋 Saliendo del sistema...\n";
            exit;

        default:
            echo "❓ Opción inválida\n";
    }
}
