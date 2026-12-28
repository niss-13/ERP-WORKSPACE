import { useEffect, useState } from "react";
import {
  ShoppingCart,
  Package,
  ClipboardList,
} from "lucide-react";

import {
  getRecentActivity,
  type Activity,
} from "../services/activity";

// Assigns an icon and colour based on activity type
const getActivityStyle = (type: string) => {
  switch (type) {
    case "Sale":
      return {
        icon: ShoppingCart,
        bg: "bg-[#F1DFDA]",
        color: "text-[#A36F67]",
      };

    case "Purchase":
      return {
        icon: ClipboardList,
        bg: "bg-[#E8DCEB]",
        color: "text-[#76577D]",
      };

    case "Inventory":
      return {
        icon: Package,
        bg: "bg-[#DFE9DE]",
        color: "text-[#57745A]",
      };

    default:
      return {
        icon: ClipboardList,
        bg: "bg-[#F1E7D4]",
        color: "text-[#987746]",
      };
  }
};

// Formats the activity date and time
const formatActivityTime = (date: string) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function RecentActivity() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetches recent activity when the component loads
  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const data = await getRecentActivity();
        setActivities(data);
      } catch (error) {
        console.error("Failed to load recent activity:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  return (
    <div className="h-full bg-white border border-[#E9DFDA] rounded-2xl p-6">
      {/* Activity heading */}
      <div className="pb-4 mb-5 border-b border-[#EFE8F0]">
        <h2 className="text-lg font-semibold text-[#453A4B]">
          Recent activity
        </h2>
        <p className="font-serif italic text-sm text-[#897A8D] mt-0.5">
          Latest business updates
        </p>
      </div>

      {/* Loading state */}
      {loading && (
        <p className="text-sm text-[#897A8D]">Loading recent activity...</p>
      )}

      {/* Empty state */}
      {!loading && activities.length === 0 && (
        <p className="text-sm text-[#897A8D]">No recent activity available.</p>
      )}

      {/* Timeline of real activity records; scrolls when the list is long */}
      {!loading && activities.length > 0 && (
        <ul className="max-h-96 overflow-y-auto pr-1">
          {activities.map((activity) => {
            const style = getActivityStyle(activity.activity_type);
            const Icon = style.icon;

            return (
              <li
                key={`${activity.activity_type}-${activity.id}`}
                className="group relative flex gap-3.5 pb-5 last:pb-0"
              >
                {/* Line joining one activity to the next */}
                <span
                  aria-hidden="true"
                  className="absolute left-[17px] top-9 bottom-0 w-px bg-[#E4D8E6] group-last:hidden"
                />

                <div
                  className={`w-9 h-9 shrink-0 rounded-full ${style.bg} ${style.color} flex items-center justify-center`}
                >
                  <Icon size={15} strokeWidth={1.7} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    <p className="text-sm font-semibold text-[#453A4B]">
                      {activity.activity_type}
                    </p>
                    <p className="text-[11px] text-[#897A8D]">
                      {formatActivityTime(activity.created_at)}
                    </p>
                  </div>
                  <p className="text-[13px] text-[#756B7B] mt-1 leading-5">
                    {activity.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default RecentActivity;