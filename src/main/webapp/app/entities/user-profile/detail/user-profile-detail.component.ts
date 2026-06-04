import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserProfileService } from '../service/user-profile.service'; // Import UserProfileService
import { IUserProfile } from '../user-profile.model';
import { DataUtils } from 'app/core/util/data-util.service';
import { ISwaplist } from '../../swaplist/swaplist.model';
import { SwaplistService } from '../../swaplist/service/swaplist.service';
import { UserBookPairService } from '../../user-book-pair/service/user-book-pair.service';

@Component({
  selector: 'jhi-user-profile-detail',
  templateUrl: './user-profile-detail.component.html',
})
export class UserProfileDetailComponent implements OnInit {
  userProfile: IUserProfile | null = null;
  signedInUserProfile: IUserProfile | null = null;
  swaplist?: ISwaplist | null = null;

  constructor(
    protected dataUtils: DataUtils,
    protected activatedRoute: ActivatedRoute,
    protected userProfileService: UserProfileService, // Inject UserProfileService
    protected swaplistService: SwaplistService,
    protected userBookPairService: UserBookPairService
  ) {}

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ userProfile }) => {
      this.userProfile = userProfile;
    });
    this.userProfileService.getCurrentUserProfile().subscribe(res => {
      this.signedInUserProfile = res;
    });
  }

  isEditMode = false;
  tempLocation = '';
  tempPhone = '';

  confirmDelete(): void {
    const result = confirm('Are you sure you want to delete?');
    if (result) {
      const userProfileIdToDelete = this.userProfile?.id;
      if (userProfileIdToDelete) {
        // Call the server-side API to delete related userBookPairs (separate call since this is done in a different repository class)
        this.userBookPairService.deletePairByUser(userProfileIdToDelete).subscribe();

        // Call the server-side API to delete the user profile and related entities
        this.userProfileService.deleteUserProfileAndRelatedEntities(userProfileIdToDelete).subscribe(
          () => {
            console.log('Profile deleted successfully!');
            alert('Profile deleted!');
            // After successful deletion, prompt user to reload the page
            const reloadConfirm = confirm('Profile deleted successfully! Reload the page to apply changes?');
            if (reloadConfirm) {
              window.location.reload(); // Reload the page
            }
          },
          (error: any) => {
            console.error('Failed to delete profile:', error);
            alert('Failed to delete profile!');
          }
        );
      } else {
        console.error('User profile ID is invalid or missing.');
        alert('Failed to delete Profile due to missing ID.');
      }
    } else {
      alert('Deletion cancelled!');
    }
  }

  startEdit(): void {
    if (this.userProfile) {
      this.tempLocation = this.userProfile.location ?? '';
      this.tempPhone = this.userProfile.telephoneNumber ?? '';
      this.isEditMode = true;
    }
  }

  cancelEdit(): void {
    if (this.userProfile) {
      this.userProfile.location = this.tempLocation;
      this.userProfile.telephoneNumber = this.tempPhone;
    }
    this.isEditMode = false;
  }

  saveChanges(): void {
    if (!this.userProfile) return;

    this.userProfileService.update(this.userProfile).subscribe({
      next: res => {
        this.userProfile = res.body;
        this.isEditMode = false;
        alert('Profile updated successfully!');
      },
      error: err => {
        console.error('Update failed', err);
        alert('Update failed!');
      },
    });
  }

  byteSize(base64String: string): string {
    return this.dataUtils.byteSize(base64String);
  }

  openFile(base64String: string, contentType: string | null | undefined): void {
    this.dataUtils.openFile(base64String, contentType);
  }

  previousState(): void {
    window.history.back();
  }

  onOwnProfilePage(): boolean {
    if (this.userProfile != null && this.signedInUserProfile != null) {
      return this.userProfile.id == this.signedInUserProfile.id;
    } else {
      return false;
    }
  }
}
