[English](../LINKS.md) · [Français](../fr/LINKS.md) · **Español** · [日本語](../ja/LINKS.md) · [中文](../zh/LINKS.md)

# Enlaces

*Estilo de enlace*, en `Configuración -> Open Manager -> Enlaces`, dibuja los enlaces entre nodos en el
lienzo clásico, en Nodes 2.0 y en OM Nodes. Los enlaces admiten clics, reenrutamiento y bridas, y
llevan su marcador de punto medio igual que con Sólido.

| Estilo | |
|---|---|
| Del tema | El `links.style` del tema activo, o Sólido. El predeterminado |
| Sólido | El propio de ComfyUI |
| Conducto de energía | Un núcleo brillante con pulsos que van de la salida a la entrada |
| Guiones fluidos | Guiones que van de la salida a la entrada |
| Cadena | Eslabones entrelazados en el color del tipo del enlace |
| Cadena oxidada | Eslabones moteados de color marrón óxido |
| Tuberías | Tuberías sombreadas con un reborde en cada extremo |
| Cordón de tela | Un cordón trenzado, con el tejido apuntando de la salida a la entrada |
| Cuerda | Cáñamo retorcido |
| Cuentas | Cuentas en un hilo |
| Arco eléctrico | Un rayo parpadeante |

*Trazado de enlace* define por dónde pasan los enlaces, en cualquier estilo. Los clics, el marcador
de punto medio y las bridas siguen el trazado dibujado.

| Trazado | |
|---|---|
| Modo de renderizado de enlace | Spline, Lineal o Recto de ComfyUI. El predeterminado |
| Placa de circuito | Pistas con esquinas cortadas que rodean los nodos y a las demás pistas, sin pasar nunca por debajo ni por encima. Los enlaces que pasan cerca se juntan uno al lado del otro. Las rutas se vuelven a trazar un momento después de que los nodos dejen de moverse |
| Física | Los enlaces cuelgan bajo la gravedad y se balancean cuando se mueve un nodo. Cuando los fotogramas llegan a menos de 40 por segundo, Cadena y Cadena oxidada dibujan eslabones más simples mientras se balancean, y los eslabones completos de nuevo cuando cuelgan quietos |

*Enlaces fantasma* desvanece cada enlace a lo largo de su propia longitud a poca distancia de las
ranuras que une, bajo un brillo que se desplaza lentamente. Los enlaces de un nodo seleccionado se
muestran completos.

*Movimiento de enlaces* ejecuta los estilos en movimiento, el balanceo de Física y el brillo
fantasma siempre, solo mientras se ejecuta un flujo de trabajo, o nunca. Se redibujan a un máximo de
30 fotogramas por segundo, con menos frecuencia cuando dibujar tarda más, y no mientras la pestaña
está oculta. Con el zoom alejado, cada estilo se dibuja más simple.

Las bridas, los enlaces ocultos como salientes y los nodos seleccionados que muestran sus enlaces ocultos son [Parches de calidad de vida](QOL-PATCHES.md), cada uno con su propio interruptor.
