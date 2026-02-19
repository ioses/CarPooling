// Internationalization (i18n) configuration
// Supports Spanish (ES) and English (EN) as specified in ERS

import { Language } from '@/types';

export const translations = {
    es: {
        // Navigation
        nav: {
            home: 'Inicio',
            search: 'Buscar Viajes',
            myTrips: 'Mis Viajes',
            myRoutes: 'Mis Rutas',
            dashboard: 'Panel',
            admin: 'Administración',
            sustainability: 'Sostenibilidad',
            profile: 'Perfil',
            logout: 'Cerrar Sesión',
            login: 'Iniciar Sesión',
            register: 'Registrarse',
        },

        // Common
        common: {
            save: 'Guardar',
            cancel: 'Cancelar',
            edit: 'Editar',
            delete: 'Eliminar',
            confirm: 'Confirmar',
            search: 'Buscar',
            filter: 'Filtrar',
            loading: 'Cargando...',
            noResults: 'No se encontraron resultados',
            error: 'Ha ocurrido un error',
            success: 'Operación exitosa',
            required: 'Campo requerido',
            optional: 'Opcional',
            back: 'Volver',
            next: 'Siguiente',
            previous: 'Anterior',
            viewAll: 'Ver todo',
            close: 'Cerrar',
        },

        // Auth
        auth: {
            email: 'Correo electrónico',
            password: 'Contraseña',
            confirmPassword: 'Confirmar contraseña',
            forgotPassword: '¿Olvidaste tu contraseña?',
            resetPassword: 'Restablecer contraseña',
            loginTitle: 'Inicia sesión en tu cuenta',
            registerTitle: 'Crea tu cuenta',
            noAccount: '¿No tienes cuenta?',
            hasAccount: '¿Ya tienes cuenta?',
            gdprConsent: 'He leído y acepto la política de privacidad y los términos de uso',
            loginError: 'Credenciales incorrectas',
            registerSuccess: 'Cuenta creada correctamente',
        },

        // Routes
        routes: {
            title: 'Mis Rutas',
            newRoute: 'Nueva Ruta',
            editRoute: 'Editar Ruta',
            origin: 'Origen',
            destination: 'Destino',
            departureTime: 'Hora de salida',
            daysOfWeek: 'Días de la semana',
            availableSeats: 'Plazas disponibles',
            notes: 'Notas adicionales',
            distance: 'Distancia',
            duration: 'Duración',
            active: 'Activa',
            paused: 'Pausada',
            noRoutes: 'Aún no has creado ninguna ruta',
            createFirst: 'Crea tu primera ruta',
            monday: 'Lunes',
            tuesday: 'Martes',
            wednesday: 'Miércoles',
            thursday: 'Jueves',
            friday: 'Viernes',
            saturday: 'Sábado',
            sunday: 'Domingo',
        },

        // Trips
        trips: {
            title: 'Mis Viajes',
            upcoming: 'Próximos',
            past: 'Anteriores',
            asDriver: 'Como conductor',
            asPassenger: 'Como pasajero',
            passengers: 'Pasajeros',
            seats: 'plazas',
            available: 'disponibles',
            full: 'Completo',
            confirmTrip: 'Confirmar viaje',
            cancelTrip: 'Cancelar viaje',
            tripConfirmed: 'Viaje confirmado',
            tripCancelled: 'Viaje cancelado',
            noTrips: 'No tienes viajes programados',
        },

        // Search
        search: {
            title: 'Buscar Viajes',
            subtitle: 'Encuentra el viaje perfecto para compartir',
            originPlaceholder: '¿Desde dónde sales?',
            destinationPlaceholder: '¿A dónde vas?',
            date: 'Fecha',
            timeWindow: 'Ventana horaria',
            minutes: 'minutos',
            searchButton: 'Buscar viajes',
            results: 'Resultados',
            matchScore: 'Coincidencia',
            reserve: 'Reservar',
            reserveSuccess: 'Plaza reservada correctamente',
            noAvailable: 'No hay viajes disponibles para los criterios seleccionados',
        },

        // Dashboard
        dashboard: {
            title: 'Tu Panel',
            welcome: 'Bienvenido/a',
            personalStats: 'Tus estadísticas',
            tripsCompleted: 'Viajes completados',
            kmShared: 'Km compartidos',
            kmSaved: 'Km ahorrados',
            co2Avoided: 'CO₂ evitado',
            thisMonth: 'Este mes',
            thisYear: 'Este año',
            allTime: 'Todo el tiempo',
            recentActivity: 'Actividad reciente',
        },

        // Sustainability
        sustainability: {
            title: 'Panel de Sostenibilidad',
            globalMetrics: 'Métricas globales',
            byPeriod: 'Por periodo',
            bySede: 'Por sede',
            totalUsers: 'Usuarios activos',
            totalTrips: 'Viajes totales',
            totalKmSaved: 'Km ahorrados',
            totalCO2: 'CO₂ evitado (kg)',
            trend: 'Tendencia',
            export: 'Exportar datos',
            exportCSV: 'Exportar CSV',
            exportXLSX: 'Exportar XLSX',
        },

        // Profile
        profile: {
            title: 'Mi Perfil',
            personalInfo: 'Información personal',
            preferences: 'Preferencias',
            language: 'Idioma',
            locationVisibility: 'Visibilidad de ubicación',
            exact: 'Exacta',
            approximate: 'Aproximada',
            role: 'Rol',
            sede: 'Sede',
            updateSuccess: 'Perfil actualizado correctamente',
        },

        // Notifications
        notifications: {
            title: 'Notificaciones',
            markAsRead: 'Marcar como leída',
            markAllRead: 'Marcar todas como leídas',
            noNotifications: 'No tienes notificaciones',
            newReservation: 'Nueva reserva en tu viaje',
            reservationCancelled: 'Reserva cancelada',
            tripConfirmed: 'Tu viaje ha sido confirmado',
            routeChanged: 'Cambio en una ruta que sigues',
        },

        // Roles
        roles: {
            passenger: 'Pasajero',
            driver: 'Conductor',
            mixed: 'Conductor/Pasajero',
            sustainability: 'Sostenibilidad',
            admin: 'Administrador',
        },
    },

    en: {
        // Navigation
        nav: {
            home: 'Home',
            search: 'Search Trips',
            myTrips: 'My Trips',
            myRoutes: 'My Routes',
            dashboard: 'Dashboard',
            admin: 'Administration',
            sustainability: 'Sustainability',
            profile: 'Profile',
            logout: 'Logout',
            login: 'Login',
            register: 'Register',
        },

        // Common
        common: {
            save: 'Save',
            cancel: 'Cancel',
            edit: 'Edit',
            delete: 'Delete',
            confirm: 'Confirm',
            search: 'Search',
            filter: 'Filter',
            loading: 'Loading...',
            noResults: 'No results found',
            error: 'An error occurred',
            success: 'Operation successful',
            required: 'Required field',
            optional: 'Optional',
            back: 'Back',
            next: 'Next',
            previous: 'Previous',
            viewAll: 'View all',
            close: 'Close',
        },

        // Auth
        auth: {
            email: 'Email',
            password: 'Password',
            confirmPassword: 'Confirm password',
            forgotPassword: 'Forgot your password?',
            resetPassword: 'Reset password',
            loginTitle: 'Sign in to your account',
            registerTitle: 'Create your account',
            noAccount: "Don't have an account?",
            hasAccount: 'Already have an account?',
            gdprConsent: 'I have read and accept the privacy policy and terms of use',
            loginError: 'Invalid credentials',
            registerSuccess: 'Account created successfully',
        },

        // Routes
        routes: {
            title: 'My Routes',
            newRoute: 'New Route',
            editRoute: 'Edit Route',
            origin: 'Origin',
            destination: 'Destination',
            departureTime: 'Departure time',
            daysOfWeek: 'Days of week',
            availableSeats: 'Available seats',
            notes: 'Additional notes',
            distance: 'Distance',
            duration: 'Duration',
            active: 'Active',
            paused: 'Paused',
            noRoutes: "You haven't created any routes yet",
            createFirst: 'Create your first route',
            monday: 'Monday',
            tuesday: 'Tuesday',
            wednesday: 'Wednesday',
            thursday: 'Thursday',
            friday: 'Friday',
            saturday: 'Saturday',
            sunday: 'Sunday',
        },

        // Trips
        trips: {
            title: 'My Trips',
            upcoming: 'Upcoming',
            past: 'Past',
            asDriver: 'As driver',
            asPassenger: 'As passenger',
            passengers: 'Passengers',
            seats: 'seats',
            available: 'available',
            full: 'Full',
            confirmTrip: 'Confirm trip',
            cancelTrip: 'Cancel trip',
            tripConfirmed: 'Trip confirmed',
            tripCancelled: 'Trip cancelled',
            noTrips: 'You have no scheduled trips',
        },

        // Search
        search: {
            title: 'Search Trips',
            subtitle: 'Find the perfect trip to share',
            originPlaceholder: 'Where are you leaving from?',
            destinationPlaceholder: 'Where are you going?',
            date: 'Date',
            timeWindow: 'Time window',
            minutes: 'minutes',
            searchButton: 'Search trips',
            results: 'Results',
            matchScore: 'Match',
            reserve: 'Reserve',
            reserveSuccess: 'Seat reserved successfully',
            noAvailable: 'No trips available for the selected criteria',
        },

        // Dashboard
        dashboard: {
            title: 'Your Dashboard',
            welcome: 'Welcome',
            personalStats: 'Your statistics',
            tripsCompleted: 'Trips completed',
            kmShared: 'Km shared',
            kmSaved: 'Km saved',
            co2Avoided: 'CO₂ avoided',
            thisMonth: 'This month',
            thisYear: 'This year',
            allTime: 'All time',
            recentActivity: 'Recent activity',
        },

        // Sustainability
        sustainability: {
            title: 'Sustainability Dashboard',
            globalMetrics: 'Global metrics',
            byPeriod: 'By period',
            bySede: 'By location',
            totalUsers: 'Active users',
            totalTrips: 'Total trips',
            totalKmSaved: 'Km saved',
            totalCO2: 'CO₂ avoided (kg)',
            trend: 'Trend',
            export: 'Export data',
            exportCSV: 'Export CSV',
            exportXLSX: 'Export XLSX',
        },

        // Profile
        profile: {
            title: 'My Profile',
            personalInfo: 'Personal information',
            preferences: 'Preferences',
            language: 'Language',
            locationVisibility: 'Location visibility',
            exact: 'Exact',
            approximate: 'Approximate',
            role: 'Role',
            sede: 'Location',
            updateSuccess: 'Profile updated successfully',
        },

        // Notifications
        notifications: {
            title: 'Notifications',
            markAsRead: 'Mark as read',
            markAllRead: 'Mark all as read',
            noNotifications: 'You have no notifications',
            newReservation: 'New reservation on your trip',
            reservationCancelled: 'Reservation cancelled',
            tripConfirmed: 'Your trip has been confirmed',
            routeChanged: 'Change in a route you follow',
        },

        // Roles
        roles: {
            passenger: 'Passenger',
            driver: 'Driver',
            mixed: 'Driver/Passenger',
            sustainability: 'Sustainability',
            admin: 'Administrator',
        },
    },
} as const;

export type TranslationKey = keyof typeof translations.es;

export function getTranslations(lang: Language) {
    return translations[lang] || translations.es;
}

export function detectBrowserLanguage(): Language {
    if (typeof window === 'undefined') return 'es';
    const browserLang = navigator.language.split('-')[0];
    return browserLang === 'en' ? 'en' : 'es';
}
