import { createApp } from 'vue'
import { ModuleRegistry, AllCommunityModule, ClientSideRowModelModule } from 'ag-grid-community'
import { LicenseManager, RowNumbersModule, TreeDataModule } from 'ag-grid-enterprise'
import './style.css'
import App from './App.vue'

ModuleRegistry.registerModules([AllCommunityModule, TreeDataModule, ClientSideRowModelModule, RowNumbersModule])
LicenseManager.setLicenseKey("[TRIAL]_this_{AG_Charts_and_AG_Grid}_Enterprise_key_{AG-117602}_is_granted_for_evaluation_only___Use_in_production_is_not_permitted___Please_report_misuse_to_legal@ag-grid.com___For_help_with_purchasing_a_production_key_please_contact_info@ag-grid.com___You_are_granted_a_{Single_Application}_Developer_License_for_one_application_only___All_Front-End_JavaScript_developers_working_on_the_application_would_need_to_be_licensed___This_key_will_deactivate_on_{12 February 2026}____[v3]_[0102]_MTc3MDg1NDQwMDAwMA==134c7b3943d88492470bef53e3e0565c");

createApp(App).mount('#app')
