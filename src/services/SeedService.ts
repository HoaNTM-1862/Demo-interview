import type { User, Room, Course, Enrollment, Schedule } from "../types";
import { StorageService } from "./StorageService";

export class SeedService {
  static seedInitialData() {
    // Only seed if we already have 20 users
    if (StorageService.get("users").length >= 20) return;

    // Clear existing to ensure a clean seed state without conflicts
    localStorage.removeItem("users");
    localStorage.removeItem("rooms");
    localStorage.removeItem("courses");
    localStorage.removeItem("enrollments");

    // 1. Seed Users (20 users: 5 Instructors, 13 Students, 2 Admins)
    const users: User[] = [];
    for (let i = 1; i <= 20; i++) {
      let role: "Instructor" | "Student" | "Admin" = "Student";
      if (i <= 5) role = "Instructor";
      else if (i >= 19) role = "Admin";

      users.push({
        id: `U${i.toString().padStart(3, "0")}`,
        name: `Người dùng ${i}`,
        email: `user${i}@training.com`,
        phone: `0900000${i.toString().padStart(3, "0")}`,
        role,
        status: i === 4 ? "Suspended" : "Active", // One suspended instructor
      });
    }
    StorageService.save("users", users);

    // 2. Seed Rooms (20 rooms)
    const rooms: Room[] = [];
    for (let i = 1; i <= 20; i++) {
      rooms.push({
        id: `R${i.toString().padStart(3, "0")}`,
        name: `Phòng học ${i}`,
        status: i === 20 ? "Maintenance" : "Active", // One maintenance room
      });
    }
    StorageService.save("rooms", rooms);

    // 3. Seed Courses (20 courses)
    // To avoid overlaps, we will assign one course per room/instructor with distinct non-overlapping schedules
    const courses: Course[] = [];
    const activeInstructors = users.filter(
      (u) => u.role === "Instructor" && u.status === "Active",
    );
    const activeRooms = rooms.filter((r) => r.status === "Active");

    const days = [
      "Thứ Hai",
      "Thứ Ba",
      "Thứ Tư",
      "Thứ Năm",
      "Thứ Sáu",
      "Thứ Bảy",
      "Chủ Nhật",
    ];
    const timeSlots = [
      { start: "08:00", end: "10:00" },
      { start: "10:15", end: "12:15" },
      { start: "13:30", end: "15:30" },
      { start: "15:45", end: "17:45" },
    ];

    let courseIdCounter = 1;

    for (let i = 0; i < 20; i++) {
      // Pick instructor (cycle through 4 active instructors)
      const instructor = activeInstructors[i % activeInstructors.length];
      // Pick room (cycle through 19 active rooms)
      const room = activeRooms[i % activeRooms.length];

      // Determine time slot to ensure no overlaps
      // By using `i` to map to a distinct (Day, TimeSlot) combination
      const dayIndex = i % days.length;
      const slotIndex = Math.floor(i / days.length) % timeSlots.length;

      const day = days[dayIndex];
      const slot = timeSlots[slotIndex];

      const cId = `C${courseIdCounter.toString().padStart(3, "0")}`;

      const schedule: Schedule = {
        id: `S${courseIdCounter.toString().padStart(3, "0")}`,
        courseId: cId,
        dayOfWeek: day,
        startTime: slot.start,
        endTime: slot.end,
      };

      // Mix statuses
      let status: "Draft" | "Open" | "InProgress" | "Completed" | "Cancelled" =
        "Draft";
      if (i % 5 === 1) status = "Open";
      if (i % 5 === 2) status = "InProgress";
      if (i % 5 === 3) status = "Completed";
      if (i % 5 === 4) status = "Cancelled";

      const today = new Date();
      // Start date logic based on status
      let startDate = new Date();
      if (status === "Draft" || status === "Open") {
        startDate.setDate(today.getDate() + 7); // Future
      } else if (status === "InProgress") {
        startDate.setDate(today.getDate() - 7); // Past
      } else if (status === "Completed" || status === "Cancelled") {
        startDate.setDate(today.getDate() - 30); // Far past
      }

      courses.push({
        id: cId,
        name: `Khóa học mẫu ${courseIdCounter}`,
        instructorId: instructor.id,
        roomId: room.id,
        startDate: startDate.toISOString().split("T")[0],
        minEnrollment: 5,
        status,
        schedules: [schedule],
      });
      courseIdCounter++;
    }
    StorageService.save("courses", courses);

    // 4. Seed Enrollments (20 enrollments)
    // Only enroll students in Open or InProgress courses (conceptually, they enrolled when it was open)
    const enrollments: Enrollment[] = [];
    const students = users.filter((u) => u.role === "Student");
    const enrollableCourses = courses.filter(
      (c) =>
        c.status === "Open" ||
        c.status === "InProgress" ||
        c.status === "Draft",
    );

    for (let i = 0; i < 20; i++) {
      const student = students[i % students.length];
      const course = enrollableCourses[i % enrollableCourses.length];

      // Ensure unique student-course pair (simple check since we loop 20 times and arrays are roughly same size, might overlap)
      // Let's just create exactly 20 unique enrollments

      enrollments.push({
        id: `E${(i + 1).toString().padStart(3, "0")}`,
        courseId: course.id,
        studentId: student.id,
        enrollmentDate: new Date().toISOString().split("T")[0],
      });
    }

    // Deduplicate just in case
    const uniqueEnrollments = enrollments.filter(
      (v, i, a) =>
        a.findIndex(
          (t) => t.courseId === v.courseId && t.studentId === v.studentId,
        ) === i,
    );
    StorageService.save("enrollments", uniqueEnrollments);
  }
}
