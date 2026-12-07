package edu.iiitb.erp.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "organisations")
public class Organisation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private String address;

    // Composition: HR contacts live and die with the organisation
    @OneToMany(mappedBy = "organisation", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<OrganisationHR> hrContacts = new ArrayList<>();

    public Integer getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public List<OrganisationHR> getHrContacts() { return hrContacts; }

    public void addHr(OrganisationHR hr) {
        hr.setOrganisation(this);
        hrContacts.add(hr);
    }
}
