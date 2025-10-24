<?php
session_start();

// Inicializar el búfer si no existe
if (!isset($_SESSION['buffer'])) {
    $_SESSION['buffer'] = [];
}

$maxSize = 5;
$accion = $_POST['accion'] ?? '';
$pedido = $_POST['pedido'] ?? '';
$mensaje = '';
$productorActivo = false;
$consumidorActivo = false;

switch ($accion) {
    case 'producir':
        if (strlen($pedido) > 10) {
            $mensaje = "⚠️ Pedido demasiado largo.";
        } elseif (count($_SESSION['buffer']) >= $maxSize) {
            $mensaje = "❌ Búfer lleno. El productor espera...";
        } else {
            $_SESSION['buffer'][] = $pedido;
            $mensaje = "🛒 Productor agregando: $pedido";
            $productorActivo = true;
        }
        break;

    case 'consumir':
        if (empty($_SESSION['buffer'])) {
            $mensaje = "⚠️ No hay pedidos para procesar";
        } else {
            $pedido = array_shift($_SESSION['buffer']);
            $mensaje = "🚚 Consumidor procesando: $pedido";
            $consumidorActivo = true;
        }
        break;

    case 'ver':
        $mensaje = "📦 Búfer (" . count($_SESSION['buffer']) . "/$maxSize): [" . implode(", ", $_SESSION['buffer']) . "]";
        break;

    default:
        $mensaje = "❓ Acción no reconocida.";
        break;
}

echo json_encode([
    'mensaje' => $mensaje,
    'buffer' => $_SESSION['buffer'],
    'maxSize' => $maxSize,
    'productorActivo' => $productorActivo,
    'consumidorActivo' => $consumidorActivo,
    'accion' => $accion,
    'pedido' => $pedido
]);
