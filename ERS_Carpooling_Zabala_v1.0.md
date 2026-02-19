Especificación de Requerimientos de Software (ERS)

Aplicación Web de Coche Compartido (Carpooling)
para ZABALA INNOVATION CONSULTING, S.A.

Versión: 1.0 (Borrador)
Fecha: 30/01/2026
Clasificación: Uso interno

Preparado por: Equipo de Producto/IT (borrador)
Propietario del documento: Gestión de Sostenibilidad / IT

# Control del documento

Este documento describe los requerimientos funcionales y no funcionales para desarrollar una aplicación web de coche compartido orientada a empleados de Zabala Innovation, con gestión de rutas, emparejamientos y reporting de impacto.

Histórico de versiones

| Versión | Fecha | Autor | Descripción de cambios |
| --- | --- | --- | --- |
| 1.0 | 30/01/2026 | Equipo Producto/IT | Primera versión del borrador (MVP + roadmap). |

Aprobaciones

| Rol | Nombre | Fecha | Firma |
| --- | --- | --- | --- |
| Gestor de sostenibilidad |  |  |  |
| Responsable IT |  |  |  |
| Representante Legal/Privacidad |  |  |  |
| Product Owner / Sponsor |  |  |  |

# 1. Introducción

La aplicación permitirá planificar y gestionar desplazamientos compartidos en coche entre empleados, con horarios y rutas recurrentes (por ejemplo, casa-oficina) y un mecanismo de emparejamiento automático para maximizar la compartición y el impacto positivo.

## 1.1 Propósito

Definir de forma clara, verificable y trazable los requerimientos del sistema para su desarrollo, validación y evolución. Este documento servirá como referencia entre negocio, IT, sostenibilidad y el proveedor de desarrollo.

## 1.2 Alcance del documento

Incluye requerimientos del MVP (primera versión productiva) y elementos planificados para versiones posteriores (V2), incluyendo una futura migración de autenticación a Microsoft Entra ID (antes Azure AD).

## 1.3 Público objetivo

Gestor de sostenibilidad, administradores técnicos, responsables de IT/seguridad, equipo de desarrollo, QA, y stakeholders de movilidad corporativa.

## 1.4 Definiciones y acrónimos

| Término | Definición |
| --- | --- |
| Carpooling | Práctica de compartir coche para un desplazamiento. |
| Ruta | Trayecto planificado entre un origen y un destino, con horario(s) definidos. |
| Trayecto | Ejecución concreta de una ruta en una fecha/hora (instancia). |
| Conductor | Empleado que ofrece plazas en su coche para una ruta/trayecto. |
| Pasajero | Empleado que reserva una plaza en un trayecto ofrecido. |
| MVP | Producto mínimo viable: conjunto de funcionalidades imprescindibles para uso real. |
| RGPD | Reglamento General de Protección de Datos (UE 2016/679). |

# 2. Visión general del sistema

El sistema ofrecerá una aplicación web responsive (desktop y móvil) para:

- Facilitar que empleados conductores publiquen rutas recurrentes y disponibilidades.
- Permitir que empleados pasajeros encuentren y reserven plazas según su origen/destino y horarios.
- Automatizar sugerencias y emparejamientos óptimos, reduciendo fricción y aumentando la adopción.
- Generar reportes visuales de uso e impacto (km ahorrados, emisiones evitadas, trayectos, usuarios, etc.).
- Proveer herramientas de administración y sostenibilidad para configuración y seguimiento.

## 2.1 Objetivos de negocio

- Reducir emisiones asociadas a desplazamientos al trabajo.
- Mejorar la ocupación media de vehículos en desplazamientos corporativos.
- Ofrecer una herramienta interna simple, segura y alineada con marca Zabala.
- Disponer de métricas y evidencias para reporting ESG y planes de movilidad.

## 2.2 Alcance funcional

En alcance (MVP):

- Registro de rutas recurrentes y oferta de plazas por parte de conductores.
- Búsqueda y reserva de plazas por parte de pasajeros.
- Emparejamiento automático basado en origen/destino y ventanas de horario.
- Gestión básica de incidencias (cancelaciones) y notificaciones.
- Dashboards y reportes configurables por periodo y sede/centro (si aplica).
- Autenticación con Supabase (correo corporativo), y preparación para migración a Entra ID (V2).
- Idiomas: castellano e inglés.

Fuera de alcance inicial (V2 o posterior):

- Cálculo con tráfico en tiempo real o predicción avanzada.
- Recompensas/gamificación compleja.
- Integración con transporte público, bicicletas u otros modos.
- App nativa (iOS/Android). El objetivo es web responsive; PWA opcional en V2.

## 2.3 Supuestos y restricciones

- El uso principal es interno (empleados Zabala).
- Los orígenes/destinos pueden representarse de forma aproximada (zona) para preservar privacidad, configurable.
- El cálculo de rutas/distancias requerirá un proveedor de cartografía/routing configurable.
- El factor de emisiones (kgCO2/km) será configurable por el Gestor de sostenibilidad.

# 3. Usuarios, roles y permisos

El sistema será multirol. Un usuario puede tener un único rol principal o roles combinados (por ejemplo, conductor y pasajero).

## 3.1 Roles propuestos

| Rol | Descripción | Ejemplos de permisos |
| --- | --- | --- |
| Empleado conductor | Publica rutas y ofrece plazas en trayectos. | Crear/editar rutas, definir plazas, ver ocupación, ver estadísticas propias. |
| Empleado pasajero | Busca rutas y reserva plazas. | Buscar/sugerencias, reservar/cancelar, ver agenda y estadísticas personales. |
| Empleado mixto | Usuario que actúa como conductor y pasajero. | Suma de permisos de conductor y pasajero. |
| Gestor de sostenibilidad | Consulta impacto y configura parámetros de reporting. | Acceso a dashboards globales, exportaciones, configuración de factores y objetivos. |
| Administrador técnico | Gestiona configuración técnica y seguridad. | Gestión de roles, políticas, auditoría, integraciones, soporte. |
| Soporte/Operaciones (opcional) | Atiende incidencias y moderación. | Gestión de incidencias, desactivación temporal de rutas, comunicaciones a usuarios. |

## 3.2 Matriz de permisos (resumen)

| Función | Pasajero | Conductor | Mixto | Sostenibilidad | Admin técnico |
| --- | --- | --- | --- | --- | --- |
| Gestionar perfil | Sí | Sí | Sí | Sí | Sí |
| Crear/editar rutas | No | Sí | Sí | No | Sí |
| Reservar/cancelar plaza | Sí | No | Sí | No | Sí (soporte) |
| Ver reportes personales | Sí | Sí | Sí | Sí | Sí |
| Ver reportes globales | No | No | No | Sí | Sí |
| Configurar sistema | No | No | No | Parcial | Sí |

# 4. Requisitos funcionales

Los requisitos se identifican con un código FR-XX y se clasifican por prioridad: MVP (imprescindible) o V2 (posterior).

## 4.1 Acceso, identidad y perfil

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-01 | Acceso | Autenticación mediante Supabase Auth con correo corporativo; soporte de recuperación de contraseña. | MVP | Un empleado puede registrarse/iniciar sesión; se bloquea el acceso a usuarios no autenticados. |
| FR-02 | Acceso | Gestión de roles asignables por administradores (pasajero, conductor, mixto, sostenibilidad, admin, soporte). | MVP | Admin puede asignar/quitar roles; UI y permisos cambian en consecuencia. |
| FR-03 | Acceso | Preparación para migración a Microsoft Entra ID: abstracción del proveedor de identidad y mapping de claims/roles. | V2 | Se puede cambiar el proveedor sin rediseño de permisos ni del modelo de usuario. |
| FR-04 | Perfil | Perfil de usuario con: nombre, email, idioma, sede/centro (opcional), modo de uso (conductor/pasajero/mixto). | MVP | Usuario puede completar/editar perfil; se valida formato y obligatoriedad. |
| FR-05 | Privacidad | Configuración de visibilidad de origen/destino: exacto o aproximado (zona) para búsquedas y pantallas. | MVP | El nivel seleccionado se respeta en listados; se reduce precisión cuando aplique. |
| FR-06 | Consentimientos | Gestión de consentimientos RGPD (aceptación explícita de política de privacidad y términos). | MVP | No se permite uso sin aceptar; queda registro con fecha y versión del texto. |

## 4.2 Gestión de rutas y trayectos

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-10 | Rutas | Crear ruta recurrente como conductor: origen, destino (incl. oficina), días de la semana, hora de salida, plazas, notas opcionales. | MVP | Ruta se crea y aparece en ‘Mis rutas’; valida horario y plazas. |
| FR-11 | Rutas | Editar/pausar/eliminar rutas recurrentes; cambios aplican a trayectos futuros. | MVP | Los trayectos futuros se actualizan; el histórico confirmado no se altera. |
| FR-12 | Rutas | Generar instancias de trayecto a partir de rutas recurrentes con horizonte configurable (p. ej., 4-8 semanas). | MVP | La agenda muestra próximos trayectos; se pueden reservar plazas. |
| FR-13 | Rutas | Cálculo automático de distancia/tiempo estimado de la ruta usando proveedor de routing configurable. | MVP | Se calcula al crear/editar; ante fallo se informa y permite reintentar. |
| FR-14 | Plazas | Gestión de plazas por trayecto: ocupación, lista de pasajeros, cancelaciones. | MVP | Ocupación se actualiza; no se permite sobre-reserva. |
| FR-15 | Ejecución | Confirmación de realización del trayecto (check-in) por conductor y/o pasajeros (configurable). | MVP | Solo los trayectos confirmados computan en reportes; queda registro de confirmación. |
| FR-16 | Recurrencia | Soportar varias franjas horarias para una misma ruta (opcional) o creación rápida de rutas similares. | V2 | El conductor puede definir alternativas o duplicar rutas con mínimos cambios. |

## 4.3 Búsqueda, emparejamiento y reservas

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-20 | Búsqueda | Buscar trayectos disponibles por origen/destino, fecha y ventana de hora (+/- configurable). | MVP | Se listan trayectos compatibles; filtros básicos funcionan. |
| FR-21 | Emparejamiento | Sugerir automáticamente mejores opciones (ranking) según proximidad, compatibilidad horaria, desviación estimada y plazas. | MVP | El usuario ve sugerencias ordenadas; ranking parametrizable. |
| FR-22 | Reserva | Reservar plaza en un trayecto con confirmación inmediata y notificación al conductor. | MVP | La plaza se reserva; conductor recibe aviso; pasajero lo ve en su agenda. |
| FR-23 | Reserva | Cancelar reserva con antelación mínima configurable y notificaciones asociadas. | MVP | Cancelación libera plaza y notifica; se registra motivo opcional. |
| FR-24 | Aprobación | Modo de reserva ‘con aprobación’ donde el conductor acepta/rechaza solicitudes. | V2 | En modo aprobación, el estado ‘pendiente’ se gestiona hasta decisión. |
| FR-25 | Compatibilidad | Configuración opcional de preferencias no sensibles (p. ej., ‘no fumar’) para filtrar/sugerir. | V2 | Preferencias se aplican en filtros; no se requieren datos sensibles. |

## 4.4 Notificaciones y comunicación

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-30 | Notificaciones | Notificaciones in-app para: reserva, cancelación, confirmación, cambios de ruta/trayecto. | MVP | Eventos relevantes crean notificación; se puede marcar como leída. |
| FR-31 | Notificaciones | Notificaciones por correo (opcional) con plantillas bilingües. | MVP | Cuando está activado, se envía email en idioma del usuario. |
| FR-32 | Mensajería | Mensajería limitada entre conductor y pasajeros dentro del contexto del trayecto. | V2 | Solo participantes pueden enviar/recibir; existe moderación/auditoría. |

## 4.5 Reporting y sostenibilidad

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-40 | Reporting | Dashboard personal: trayectos, km compartidos, km ahorrados estimados y CO2 evitado. | MVP | El usuario ve métricas por periodo; los cálculos son consistentes. |
| FR-41 | Reporting | Dashboard de sostenibilidad: métricas agregadas por periodo y sede/centro, con gráficos (tendencias). | MVP | Filtrado y agregación funcionan; gráficos responden a filtros. |
| FR-42 | Reporting | Exportación CSV/XLSX de agregados y/o detalle según permisos. | MVP | Exporta con columnas definidas; respeta minimización de datos. |
| FR-43 | Parámetros | Configuración de factores y objetivos: emisiones por km, ocupación base, criterios de cálculo. | MVP | Cambios quedan versionados; afectan reportes desde fecha de vigencia. |
| FR-44 | Auditoría | Registro de auditoría para acciones clave (roles, exportaciones, cambios de parámetros, borrados). | MVP | Admin puede consultar eventos con fecha, actor y acción. |

## 4.6 Administración y configuración

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-50 | Administración | Panel para gestión de usuarios: roles, estado (activo/bloqueado) y soporte. | MVP | Admin puede buscar usuarios, cambiar roles y bloquear; queda auditoría. |
| FR-51 | Administración | Configuración de sedes/centros, destinos corporativos (oficinas) y políticas (ventanas horarias, cancelaciones). | MVP | Se pueden crear/editar sedes; las políticas se aplican en reservas. |
| FR-52 | Moderación | Gestión de incidencias (no presentación, cancelaciones tardías) por soporte. | V2 | Se registra incidencia; soporte puede cerrar y dejar comentarios. |
| FR-53 | Legal | Gestión de textos legales (privacidad, términos) y traducciones, con versionado. | MVP | Se publica nueva versión; usuarios re-aceptan cuando proceda. |

## 4.7 Internacionalización (i18n)

| ID | Módulo | Requisito | Prioridad | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| FR-60 | Idiomas | Soporte de castellano e inglés en UI y notificaciones; selección por usuario y detección inicial por navegador. | MVP | Toda la UI se muestra en idioma seleccionado; fallback correcto. |

# 5. Requisitos no funcionales

Los requisitos no funcionales se identifican con un código NFR-XX.

| ID | Categoría | Requisito | Métrica/Criterio | Prioridad |
| --- | --- | --- | --- | --- |
| NFR-01 | Usabilidad | Publicación de ruta y reserva en 3 pasos o menos (flujos principales). | Pruebas con usuarios: tasa de éxito >= 85%. | MVP |
| NFR-02 | Responsive | Soporte completo en móvil y desktop; diseño responsive. | Sin scroll horizontal; QA en resoluciones comunes. | MVP |
| NFR-03 | Rendimiento | LCP objetivo <= 2.5 s en condiciones estándar. | Medido con Lighthouse/monitorización. | MVP |
| NFR-04 | Escalabilidad | Soportar >= 2.000 usuarios y 10.000 trayectos/mes. | Pruebas de carga; latencia p95 acordada. | MVP |
| NFR-05 | Disponibilidad | Disponibilidad objetivo >= 99.5% mensual. | Monitorización y alertas; runbooks. | MVP |
| NFR-06 | Seguridad | Cifrado en tránsito (TLS) y en reposo; secretos fuera del cliente. | Revisión de configuración; pentest básico. | MVP |
| NFR-07 | Control de acceso | Autorización basada en roles y mínimo privilegio. | Pruebas de permisos y endpoints. | MVP |
| NFR-08 | Privacidad (RGPD) | Privacidad por diseño: minimización, visibilidad configurable y retención. | Evaluación RGPD y evidencias. | MVP |
| NFR-09 | Auditoría | Trazabilidad de acciones administrativas y exportaciones. | Eventos auditables con actor/fecha. | MVP |
| NFR-10 | Accesibilidad | Cumplir WCAG 2.1 AA en componentes críticos. | Checklist y herramientas automáticas + revisión manual. | MVP |
| NFR-11 | Mantenibilidad | Código TypeScript, modular y con pruebas automatizadas. | Cobertura mínima acordada; linters; CI. | MVP |
| NFR-12 | Observabilidad | Logs estructurados, métricas y alertas. | Dashboards; correlación por request-id. | MVP |
| NFR-13 | Internacionalización | Textos externalizados; formatos de fecha/hora por locale. | QA ES/EN; fallback seguro. | MVP |
| NFR-14 | Compatibilidad | Compatibilidad con navegadores modernos (últimas 2 versiones). | Matriz de compatibilidad; pruebas E2E. | MVP |
| NFR-15 | Portabilidad auth | Capacidad de migrar autenticación a Entra ID sin cambios en UX principal. | Arquitectura con proveedor de identidad intercambiable. | V2 |

## 5.1 Cálculo de métricas de impacto (definición)

Para garantizar consistencia, el sistema debe definir y documentar sus fórmulas. Los siguientes cálculos se proponen como base y deberán validarse por Sostenibilidad:

- Km compartidos: suma de la distancia de trayectos confirmados con al menos 2 ocupantes.
- Km ahorrados (estimación): distancia del trayecto multiplicada por (nPasajeros) si se asume que cada pasajero hubiera ido en coche propio. Alternativa: aplicar un factor conservador configurable.
- Emisiones evitadas: km ahorrados * factor_emisiones (kgCO2/km).
- Usuarios activos: usuarios con al menos 1 trayecto confirmado en el periodo.

Nota: El factor de emisiones y la metodología (conservadora o completa) deben ser configurables y quedar versionados para trazabilidad de reporting.

# 6. Requisitos técnicos y arquitectura

Se propone una arquitectura web moderna con separación clara entre UI, lógica de negocio y datos.

## 6.1 Propuesta tecnológica (orientativa)

| Capa | Propuesta | Notas |
| --- | --- | --- |
| Frontend | React + Next.js (TypeScript) | SSR/SSG opcional; routing; buen soporte i18n. |
| UI | Tailwind CSS + componenteería | Diseño responsive y consistente; alineable a marca. |
| Backend | Supabase (Postgres + Edge Functions) | API y lógica serverless; RLS para seguridad. |
| Auth (MVP) | Supabase Auth | Email corporativo; MFA opcional. |
| Auth (V2) | Microsoft Entra ID (OIDC/OAuth2) | SSO corporativo; posible SCIM para provisión. |

## 6.2 Supabase (MVP)

- PostgreSQL como base de datos principal.
- Row Level Security (RLS) para aplicar permisos por rol y propiedad de datos.
- Supabase Auth para registro/login; posibilidad de restringir por dominios de email.
- Funciones serverless/Edge Functions para lógica de emparejamiento, notificaciones y cálculos.

## 6.3 Proveedor de mapas y cálculo de rutas

Para calcular distancias, tiempos estimados y desviaciones, se requiere un servicio de routing. El proveedor debe ser configurable (por coste, cobertura y condiciones de uso).

- Soporte de geocodificación (convertir dirección a coordenadas) y reverse geocoding (opcional).
- Cálculo de ruta con distancia (km) y duración estimada (min).
- Cálculo de ‘desviación’ de un conductor al recoger/dejar a un pasajero (para ranking).
- Controles de privacidad: posibilidad de almacenar ubicaciones aproximadas (zonas) en lugar de direcciones exactas.

## 6.4 Estrategia de migración de autenticación a Entra ID (V2)

La solución debe diseñarse con independencia del proveedor de identidad. Se recomienda:

- Definir un identificador interno de usuario y no depender del formato del proveedor (subject/oid).
- Implementar un servicio de ‘Identity Adapter’ que traduzca claims a roles y atributos.
- Planificar migración: coexistencia temporal (doble login) o migración por corte, según IT.
- Considerar provisión automática de usuarios (SCIM) o sincronización con directorio, si se requiere.

# 7. Modelo de datos (alto nivel)

Modelo orientativo para el MVP. El detalle se concretará durante diseño técnico.

| Entidad | Campos clave (ejemplos) | Relaciones |
| --- | --- | --- |
| Usuario | id, email, nombre, idioma, rol(es), sede, visibilidad_ubicación | 1..N con Ruta; 1..N con Reserva |
| Sede/Centro | id, nombre, dirección/ubicación, país | 1..N con Usuario; 1..N con Destino |
| Destino corporativo | id, sede_id, nombre, ubicación | N..1 con Sede; usado por Ruta |
| Ruta | id, conductor_id, origen, destino, recurrencia, hora, plazas | N..1 con Usuario; 1..N con Trayecto |
| Trayecto | id, ruta_id, fecha_hora, plazas_totales, estado | N..1 con Ruta; 1..N con Reserva |
| Reserva | id, trayecto_id, pasajero_id, estado, timestamps | N..1 con Trayecto; N..1 con Usuario |
| Confirmación | id, trayecto_id, usuario_id, confirmada, timestamp | N..1 con Trayecto; N..1 con Usuario |
| Parámetro | id, clave, valor, vigencia_desde, versión | Usado por reporting/cálculos |

## 7.1 Consideraciones de privacidad en el modelo

- Almacenar ubicaciones con el mínimo nivel de precisión necesario para el emparejamiento.
- Separar datos identificativos (PII) de datos de actividad cuando sea posible.
- Aplicar RLS en Supabase para que un usuario solo pueda acceder a sus rutas/reservas y a datos agregados según rol.

# 8. Seguridad, privacidad y cumplimiento RGPD

## 8.1 Principios

- Privacidad por diseño y por defecto: minimización de datos y controles de visibilidad.
- Acceso basado en roles y mínimo privilegio.
- Seguridad en profundidad: RLS, validación servidor, cifrado, auditoría.

## 8.2 Datos personales tratados (orientativo)

Ejemplos de categorías de datos:

- Identificación: nombre, email corporativo.
- Datos de movilidad: origen/destino (posiblemente aproximado), horarios, trayectos confirmados.
- Datos técnicos: logs de acceso, eventos de auditoría.

## 8.3 Base legal, transparencia y derechos

- Información clara al usuario (política de privacidad y términos), disponible en ES/EN.
- Registro de consentimientos y versiones de textos legales.
- Mecanismos para ejercer derechos: acceso, rectificación, supresión, limitación y portabilidad (según aplique).

## 8.4 Retención y borrado

Definir una política de retención alineada con necesidades de reporting y obligaciones. Ejemplo: datos de detalle limitados en el tiempo y mantenimiento de agregados anonimizados.

## 8.5 Evaluación de impacto y registro de actividades

Se recomienda realizar un análisis RGPD (incluida DPIA si corresponde) antes de la puesta en producción, especialmente por el tratamiento de datos de movilidad. El sistema debe facilitar evidencias (auditoría y configuración).

# 9. Experiencia de usuario (UX), UI y marca

## 9.1 Principios de diseño

- Interfaz moderna, clara e intuitiva; foco en tareas principales (publicar ruta, reservar plaza, confirmar trayecto).
- Diseño responsive, mobile-first para uso desde móvil.
- Uso de componentes consistentes y sistema de diseño (design system).
- Mensajes y validaciones accesibles y comprensibles (sin tecnicismos).

## 9.2 Identidad visual Zabala

La UI debe alinearse con la identidad visual corporativa de Zabala Innovation (logotipo, paleta, tipografías, tono). Se recomienda utilizar un conjunto de tokens de diseño (colores, espaciados, tipografía) configurables para adaptarse a la guía de marca vigente.

## 9.3 Internacionalización de la interfaz

- Idioma por defecto según navegador, editable en perfil.
- Traducción completa de UI, emails y textos legales (ES/EN).
- Formato local de fechas/horas y números.

# 10. Calidad, pruebas y aceptación

## 10.1 Estrategia de pruebas

- Unitarias: lógica de emparejamiento, validaciones y utilidades.
- Integración: flujos con Supabase (auth, RLS, consultas).
- End-to-end (E2E): publicar ruta, buscar, reservar, cancelar, confirmar, dashboards.
- Seguridad: pruebas de autorización (RLS) y OWASP Top 10 (básico).
- Performance: medición de carga y tiempos de respuesta de endpoints críticos.
- Accesibilidad: revisión WCAG 2.1 AA en páginas principales.

## 10.2 Criterios de aceptación del MVP (resumen)

- Login y roles funcionando; usuarios sin rol admin no acceden a paneles restringidos.
- Conductores pueden publicar rutas y generar trayectos; pasajeros pueden reservar/cancelar sin sobre-reserva.
- Emparejamiento sugiere opciones relevantes en base a origen/destino/horario.
- Confirmación de trayectos operativa y usada en el cálculo de reportes.
- Dashboards personales y de sostenibilidad con filtros y exportaciones.
- Cumplimiento RGPD: consentimiento, minimización y controles de visibilidad.
- Soporte bilingüe ES/EN en UI y comunicaciones clave.

# 11. Roadmap (MVP y evolución)

## 11.1 MVP (primera versión)

- Supabase Auth + base de datos (Postgres) y RLS.
- Gestión de rutas recurrentes y trayectos, plazas y reservas.
- Emparejamiento básico (origen/destino/horario) y ranking configurable.
- Confirmación de trayectos y reporting (personal + sostenibilidad).
- Idiomas ES/EN y textos legales RGPD.
- Interfaz responsive alineada a marca Zabala.

## 11.2 V2 (post-MVP)

- SSO con Microsoft Entra ID (OIDC/OAuth2) y posible provisión (SCIM).
- Modo de reservas con aprobación del conductor.
- Mensajería y coordinación dentro del trayecto.
- Mejoras en emparejamiento (desviación, múltiples alternativas, preferencias opcionales).
- PWA (instalable) y/o notificaciones push (si se decide).
- Métricas avanzadas y objetivos/alertas de sostenibilidad.

# 12. Anexos

## 12.1 Requisitos de reporting (campos sugeridos)

Campos típicos para exportación (según permisos):

- Fecha/hora del trayecto, sede/centro, distancia (km), duración estimada (min).
- Conductor (id interno), número de pasajeros, estado del trayecto (confirmado/cancelado).
- Km compartidos, km ahorrados estimados, CO2 evitado (según factor vigente).

## 12.2 Glosario extendido (opcional)

Pendiente de completar durante el proyecto (por ejemplo, definición exacta de ‘km ahorrados’ y ‘usuarios activos’).
