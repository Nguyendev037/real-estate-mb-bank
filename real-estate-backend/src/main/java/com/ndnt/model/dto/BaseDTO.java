package com.ndnt.model.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Getter;
import lombok.Setter;

import java.util.Date;

@Getter
@Setter
public abstract class BaseDTO {
    private Integer id;
    private Date createdDate;
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String createdBy;
    private Date modifiedDate;
    @JsonInclude(JsonInclude.Include.NON_NULL)
    private String modifiedBy;
}
