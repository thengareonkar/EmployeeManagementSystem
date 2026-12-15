import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Department {
    private final String departmentId;
    private final String name;
    private final String headOfDepartment;
    private final String building;
    private final int studentCount;

    public Department(String departmentId, String name, String headOfDepartment, String building, int studentCount) {
        this.departmentId = departmentId;
        this.name = name;
        this.headOfDepartment = headOfDepartment;
        this.building = building;
        this.studentCount = studentCount;
    }

    public String getDepartmentId() {
        return departmentId;
    }

    public String getName() {
        return name;
    }

    public String getHeadOfDepartment() {
        return headOfDepartment;
    }

    public String getBuilding() {
        return building;
    }

    public int getStudentCount() {
        return studentCount;
    }

    public static List<Department> sampleData() {
        List<Department> departments = new ArrayList<>();
        departments.add(new Department("DEPT-101", "Computer Science", "Dr. Maya Patel", "Innovation Hall", 320));
        departments.add(new Department("DEPT-102", "Business Administration", "Prof. Daniel Brooks", "Commerce Building", 275));
        departments.add(new Department("DEPT-103", "Graphic Design", "Dr. Sofia Chen", "Arts Center", 148));
        departments.add(new Department("DEPT-104", "Psychology", "Prof. Amara Lewis", "Humanities Hall", 196));
        return Collections.unmodifiableList(departments);
    }

    @Override
    public String toString() {
        return departmentId + " | " + name + " | Head: " + headOfDepartment
                + " | Building: " + building + " | Students: " + studentCount;
    }

    public static void main(String[] args) {
        for (Department department : sampleData()) {
            System.out.println(department);
        }
    }
}
