package edu.iiitb.erp.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "departments")
public class Department {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "department_id")
    private Integer departmentId;
    private String name;
    private Integer capacity;

    public Integer getDepartmentId() { return departmentId; }
    public String getName() { return name; }
    public Integer getCapacity() { return capacity; }
}
