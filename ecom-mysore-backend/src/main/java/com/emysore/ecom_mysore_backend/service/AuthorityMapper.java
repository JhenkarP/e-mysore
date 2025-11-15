package com.emysore.ecom_mysore_backend.service;

import org.springframework.stereotype.Service;

@Service
public class AuthorityMapper {

        public String buildAuthorityPath(String category, boolean escalated) {

                if (category == null)
                        category = "Others";

                category = category.trim().toLowerCase();

                String full = switch (category) {

                        case "roads" -> """
                                        Lower Authority:
                                        MCC – Engineering (Roads) Section
                                        Assistant Engineer (AE)
                                        Junior Engineer (JE)

                                        Higher Authority:
                                        MCC Executive Engineer (EE)
                                        MCC Commissioner
                                        Public Works Department (PWD)
                                        """;

                        case "water", "water supply" -> """
                                        Lower Authority:
                                        Vani Vilas Water Works (VVWW) – Pipeline Section
                                        JE / AE Water Supply

                                        Higher Authority:
                                        MCC Water Engineer
                                        KUWS&DB (Projects Division)
                                        MCC Commissioner
                                        """;

                        case "waste", "waste management" -> """
                                        Lower Authority:
                                        MCC – Solid Waste Management (SWM) Ward Supervisor
                                        Health Inspector (HI)

                                        Higher Authority:
                                        MCC Zonal Health Officer
                                        MCC Health Officer
                                        MCC Commissioner
                                        """;

                        case "electricity" -> """
                                        Lower Authority:
                                        CESC – Section Office
                                        Lineman / Junior Engineer (JE)

                                        Higher Authority:
                                        CESC Assistant Executive Engineer (AEE)
                                        CESC Executive Engineer (EE)
                                        CESC Superintendent Engineer (SE)
                                        """;

                        case "street light", "streetlights" -> """
                                        Lower Authority:
                                        MCC Electrical Section – JE / AE

                                        Higher Authority:
                                        MCC Electrical Executive Engineer
                                        MCC Commissioner
                                        """;

                        case "drainage" -> """
                                        Lower Authority:
                                        MCC – Underground Drainage (UGD) Section
                                        JE / AE (Drainage)

                                        Higher Authority:
                                        MCC Executive Engineer (UGD)
                                        KUWS&DB (Major UGD Projects)
                                        MCC Commissioner
                                        """;

                        case "public safety" -> """
                                        Lower Authority:
                                        Local Police Station
                                        Sub-Inspector (SI)

                                        Higher Authority:
                                        Circle Inspector (CI)
                                        Assistant Commissioner of Police (ACP)
                                        Deputy Commissioner of Police (DCP)
                                        Commissioner of Police, Mysuru
                                        """;

                        case "sewage" -> """
                                        Lower Authority:
                                        MCC UGD – JE / AE
                                        Manhole/Sewerage Field Response Team

                                        Higher Authority:
                                        MCC Executive Engineer (UGD)
                                        KUWS&DB (STP Division)
                                        MCC Commissioner
                                        """;

                        case "garbage" -> """
                                        Lower Authority:
                                        MCC Ward-level SWM Supervisor
                                        Pourakarmikas (Garbage workers)

                                        Higher Authority:
                                        Health Inspector
                                        Zonal Health Officer
                                        MCC Health Officer
                                        MCC Commissioner
                                        """;

                        default -> """
                                        Lower Authority:
                                        Ward Office / Local MCC Department (JE/AE)

                                        Higher Authority:
                                        Executive Engineer / Health Officer / Town Planner
                                        MCC Commissioner
                                        District Commissioner (DC)
                                        """;
                };

                // SPLIT LOWER vs HIGHER
                String lower = full.substring(0, full.indexOf("Higher Authority:")).trim();
                String higher = full.substring(full.indexOf("Higher Authority:")).trim();

                return escalated ? higher : lower;
        }
}
