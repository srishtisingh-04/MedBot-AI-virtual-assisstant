import { getAuthState, logout } from '../services/authService';
import { getUserAppointments, createAppointment, cancelAppointment } from '../services/appointmentService';
import { getDoctors } from '../services/doctorService';
import { Appointment, Doctor } from '../types';
import { navigate } from '../router';

export function renderAppointmentsPage(): void {
    const app = document.getElementById('app');
    if (!app) return;

    const authState = getAuthState();

    app.innerHTML = `
        <nav class="navbar navbar-expand-lg navbar-light bg-white shadow">
            <div class="container-fluid">
                <a class="navbar-brand" href="#"><i class="bi bi-heart-pulse-fill"></i> MediBot</a>
                <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span class="navbar-toggler-icon"></span>
                </button>
                <div class="collapse navbar-collapse" id="navbarNav">
                    <ul class="navbar-nav ms-auto">
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="dashboardNavLink"><i class="bi bi-house-fill"></i> Dashboard</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link active" href="#"><i class="bi bi-calendar-check"></i> Appointments</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="chatbotNavLink"><i class="bi bi-chat-dots"></i> Chat Bot</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="#" id="logoutLink"><i class="bi bi-box-arrow-right"></i> Logout</a>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>

        <div class="dashboard-container">
            <div class="appointments-container">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h2><i class="bi bi-calendar-check"></i> My Appointments</h2>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#bookAppointmentModal">
                        <i class="bi bi-plus-circle"></i> Book Appointment
                    </button>
                </div>

                <div id="appointmentsList">
                    <div class="text-center">
                        <p class="text-muted">Loading appointments...</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Book Appointment Modal -->
        <div class="modal fade" id="bookAppointmentModal" tabindex="-1">
            <div class="modal-dialog modal-lg">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Book New Appointment</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="appointmentForm">
                            <div class="mb-3">
                                <label for="doctorSelect" class="form-label">Select Doctor</label>
                                <select class="form-select" id="doctorSelect" required>
                                    <option value="">Choose a doctor...</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label for="appointmentDate" class="form-label">Date & Time</label>
                                <input type="datetime-local" class="form-control" id="appointmentDate" required>
                            </div>
                            <div class="mb-3">
                                <label for="appointmentReason" class="form-label">Reason</label>
                                <textarea class="form-control" id="appointmentReason" rows="3"></textarea>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
                        <button type="button" class="btn btn-primary" id="submitAppointmentBtn">Book Appointment</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    loadAppointments();
    loadDoctors();

    // Add navigation listeners
    document.getElementById('dashboardNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/dashboard');
    });

    document.getElementById('chatbotNavLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        navigate('/chatbot');
    });

    document.getElementById('logoutLink')?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    document.getElementById('submitAppointmentBtn')?.addEventListener('click', async () => {
        const doctorSelect = document.getElementById('doctorSelect') as HTMLSelectElement;
        const appointmentDate = document.getElementById('appointmentDate') as HTMLInputElement;
        const appointmentReason = document.getElementById('appointmentReason') as HTMLTextAreaElement;

        if (!doctorSelect.value || !appointmentDate.value) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            await createAppointment({
                doctor_id: parseInt(doctorSelect.value),
                appointment_date: appointmentDate.value,
                reason: appointmentReason.value
            });

            alert('Appointment booked successfully!');
            loadAppointments();
            // Close modal
            const modal = bootstrap.Modal.getInstance(document.getElementById('bookAppointmentModal')!);
            modal?.hide();
        } catch (error: any) {
            alert('Error booking appointment: ' + error.message);
        }
    });
}

async function loadAppointments(): Promise<void> {
    const appointmentsList = document.getElementById('appointmentsList');
    
    try {
        const appointments = await getUserAppointments();
        
        if (appointments.length === 0) {
            appointmentsList!.innerHTML = `
                <div class="alert alert-info">
                    <i class="bi bi-info-circle"></i> You have no appointments scheduled yet.
                </div>
            `;
            return;
        }

        appointmentsList!.innerHTML = appointments.map(appointment => `
            <div class="appointment-card">
                <div class="d-flex justify-content-between align-items-start mb-3">
                    <div>
                        <h5>Dr. ${appointment.doctor_name || 'Unknown'}</h5>
                        <p class="text-muted mb-0">
                            <i class="bi bi-calendar3"></i> ${new Date(appointment.appointment_date).toLocaleDateString()}
                            <i class="bi bi-clock ms-3"></i> ${new Date(appointment.appointment_date).toLocaleTimeString()}
                        </p>
                    </div>
                    <span class="appointment-status status-${appointment.status}">${appointment.status}</span>
                </div>
                ${appointment.reason ? `<p><strong>Reason:</strong> ${appointment.reason}</p>` : ''}
                ${appointment.notes ? `<p class="text-muted"><strong>Notes:</strong> ${appointment.notes}</p>` : ''}
                ${appointment.status === 'pending' ? `
                    <button class="btn btn-sm btn-danger" onclick="cancelAppointment(${appointment.id})">
                        <i class="bi bi-x-circle"></i> Cancel
                    </button>
                ` : ''}
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading appointments:', error);
        appointmentsList!.innerHTML = '<div class="alert alert-danger">Error loading appointments</div>';
    }
}

async function loadDoctors(): Promise<void> {
    const doctorSelect = document.getElementById('doctorSelect');
    
    try {
        const doctors = await getDoctors();
        
        doctors.forEach(doctor => {
            const option = document.createElement('option');
            option.value = doctor.id.toString();
            option.textContent = `Dr. ${doctor.full_name} - ${doctor.specialization}`;
            doctorSelect?.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading doctors:', error);
    }
}

// Global function for canceling appointments
(window as any).cancelAppointment = async (appointmentId: number) => {
    if (confirm('Are you sure you want to cancel this appointment?')) {
        try {
            await cancelAppointment(appointmentId);
            alert('Appointment cancelled successfully');
            loadAppointments();
        } catch (error: any) {
            alert('Error cancelling appointment: ' + error.message);
        }
    }
};

