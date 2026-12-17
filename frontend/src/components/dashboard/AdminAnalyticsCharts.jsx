import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

const PIE_COLORS = ['#0F766E', '#C59B43', '#14362B', '#DC2626', '#6B7280'];

export default function AdminAnalyticsCharts({ charts = {} }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Monthly Hotel vs Guide Bookings */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h3 className="text-base font-extrabold text-forest-800">
          Monthly Hotel vs. Guide Bookings
        </h3>
        <p className="text-xs text-forest-500">Last 6 months booking volume</p>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.monthlyBookingTrends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD1" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="hotelBookings" name="Hotel Bookings" fill="#14362B" radius={[6, 6, 0, 0]} />
              <Bar dataKey="guideBookings" name="Guide Bookings" fill="#0F766E" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Registration Trends */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h3 className="text-base font-extrabold text-forest-800">User Registration Trends</h3>
        <p className="text-xs text-forest-500">Monthly account growth across all roles</p>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={charts.userRegistrationTrends || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD1" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="registrations"
                name="New Users"
                stroke="#0F766E"
                fill="#A9CDC0"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Popular Destinations */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h3 className="text-base font-extrabold text-forest-800">Most Popular Destinations</h3>
        <p className="text-xs text-forest-500">Ranked by traveler review engagement</p>
        <div className="mt-4 h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.popularDestinations || []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD1" />
              <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="reviews" name="Reviews" fill="#C59B43" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Booking Status Distribution */}
      <div className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card">
        <h3 className="text-base font-extrabold text-forest-800">Booking Status Distribution</h3>
        <p className="text-xs text-forest-500">Combined hotel and guide reservations</p>
        <div className="mt-4 h-72">
          {charts.bookingStatusDistribution?.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.bookingStatusDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {charts.bookingStatusDistribution.map((_, idx) => (
                    <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-forest-500">
              No booking data recorded yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
