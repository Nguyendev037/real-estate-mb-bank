package com.ndnt.repositories;

import com.ndnt.model.entity.AssignmentPropertyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AssignmentPropertyRepository extends JpaRepository<AssignmentPropertyEntity, Integer> {
    interface StaffLoad {
        Integer getStaffId();
        long getTotal();
    }

    @Query("select a.staff.id as staffId, count(a) as total from AssignmentPropertyEntity a where a.property.status = :status group by a.staff.id")
    List<StaffLoad> countByStaff(@Param("status") String status);

    boolean existsByProperty_Id(Integer propertyId);

    void deleteAllByProperty_Id(Integer id);

    List<AssignmentPropertyEntity> findByProperty_Id(Integer propertyId);

    boolean existsByStaff_IdAndProperty_Id(Integer staffId, Integer propertyId);
}
